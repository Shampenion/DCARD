// ==========================================

// DCARD V28 — ІГРОВИЙ РУШІЙ (js/engine.js)

// Стан партії, Бюджет сили, віяло руки, ШІ ботів, цикл дуелей та турнір

// ==========================================

const rnd = k => Math.floor(Math.random() * k);
let HS = 0;
const sl = ms => {
  const x = HS; HS = 0;
  return new Promise(r => {
    if (window.MatchCleanup) MatchCleanup.setTimeout(r, ms + x);
    else setTimeout(r, ms + x);
  });
};

const VOL = { m: .5, s: 1 };
let MU = null, P = [], n = 4, ptr = 0, turn = 1, gameId = 0, res = null, T = {}, CU = { a: -1, d: -1 }, AC, mute = false, cam = 0;
let SESSION_PREV_DMG = {}; // пам'ять сеансу про отриману шкоду для Батога Фурії (не скидається між партіями)
let isPaused = false;
let STAT = [], TOUR = null, CAMPAIGN = null;
let tourElimPromptShown = false, tourSpectating = false, endFxTimer = null, tartarusTimers = [];
let earlyElimSettled = false, earlyElimSummary = null;

// ===== ПОМІЧНИКИ ДЛЯ «ДАРІВ ВІВТАРЯ» =====
const hasRelic = (pIdx, relicId) => {
  if (!TOUR || !Array.isArray(TOUR.relics)) return false;
  const p = P[pIdx];
  const tIdx = p ? (p.globalTourIdx ?? p.tourIdx ?? pIdx) : pIdx;
  return Array.isArray(TOUR.relics[tIdx]) && TOUR.relics[tIdx].includes(relicId);
};

const getPlayerRelics = (pIdx) => {
  if (!TOUR || !Array.isArray(TOUR.relics)) return [];
  const p = P[pIdx];
  const tIdx = p ? (p.globalTourIdx ?? p.tourIdx ?? pIdx) : pIdx;
  return (TOUR.relics[tIdx] || []).map(id => RELIC_BY_ID[id]).filter(Boolean);
};

function applyRelicHealBonus(pIdx, baseHeal, isSecondActor = false) {
  let hv = baseHeal;
  if (isSecondActor && hasRelic(pIdx, "depth_silence")) hv += 6;
  if (hasRelic(pIdx, "cup_asclepius")) hv = Math.round(hv * 1.2);
  return hv;
}

function rollThreeRelics(excludeIds = []) {
  const pool = ALTAR_RELICS.filter(r => !excludeIds.includes(r.id));
  const weights = { bronze: 50, silver: 35, gold: 15 };
  const picked = [];
  const avail = [...pool];
  while (picked.length < 3 && avail.length) {
    const totalW = avail.reduce((s, r) => s + (weights[r.tier] || 20), 0);
    let roll = Math.random() * totalW, idx = 0;
    for (let i = 0; i < avail.length; i++) {
      roll -= (weights[avail[i].tier] || 20);
      if (roll <= 0) { idx = i; break; }
    }
    picked.push(avail.splice(idx, 1)[0]);
  }
  return picked;
}

// ===== ПРОФІЛЬ ДУЕЛЯНТА (localStorage) =====
const PROFILE_KEY = "dcard_duelist_profile_v1";
let PROFILE = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    if (saved && typeof saved === "object") {
      const avById = typeof saved.avatarId === "string" ? AVATARS.findIndex(a => a.id === saved.avatarId) : -1;
      const bnById = typeof saved.bannerId === "string" ? PL_BANNERS.findIndex(b => b.id === saved.bannerId) : -1;
      const resolvedCrest = avById >= 0 ? avById : (Number.isInteger(saved.crest) ? Math.max(0, Math.min(AVATARS.length - 1, saved.crest)) : 0);
      const resolvedBanner = bnById >= 0 ? bnById : (Number.isInteger(saved.banner) ? Math.max(0, Math.min(PL_BANNERS.length - 1, saved.banner)) : 0);
      return {
        name: String(saved.name || "ТИ").slice(0, 14),
        crest: resolvedCrest,
        avatarId: (AVATARS[resolvedCrest] && AVATARS[resolvedCrest].id) || "crown",
        banner: resolvedBanner,
        bannerId: (PL_BANNERS[resolvedBanner] && PL_BANNERS[resolvedBanner].id) || "obsidian",
        wins: Number(saved.wins) || 0,
        games: Number(saved.games) || 0,
        streak: Number(saved.streak) || 0,
        bestHit: Number(saved.bestHit) || 0,
        cardUsage: (() => {
          const raw = saved.cardUsage && typeof saved.cardUsage === "object" ? saved.cardUsage : {};
          const clean = {};
          Object.entries(raw).forEach(([k, v]) => {
            const t = k.split(":")[0];
            if (t && typeof NAMES !== "undefined" && NAMES[t]) clean[k] = Number(v) || 0;
          });
          return clean;
        })(),
        campaignMaxLvl: Math.max(1, Math.min(10, Number(saved.campaignMaxLvl) || 1)),
        campaignCleared: Array.isArray(saved.campaignCleared) ? saved.campaignCleared : [],
        campaignStars: saved.campaignStars && typeof saved.campaignStars === "object" ? saved.campaignStars : {},
        campaignRewards: Array.isArray(saved.campaignRewards) ? saved.campaignRewards : [],
        campaignChestsClaimed: Array.isArray(saved.campaignChestsClaimed) ? saved.campaignChestsClaimed : [],
        campaign2MaxLvl: Math.max(1, Math.min(10, Number(saved.campaign2MaxLvl) || 1)),
        campaign2Cleared: Array.isArray(saved.campaign2Cleared) ? saved.campaign2Cleared : [],
        campaign2Stars: saved.campaign2Stars && typeof saved.campaign2Stars === "object" ? saved.campaign2Stars : {},
        campaign2Rewards: Array.isArray(saved.campaign2Rewards) ? saved.campaign2Rewards : [],
        campaign2ChestsClaimed: Array.isArray(saved.campaign2ChestsClaimed) ? saved.campaign2ChestsClaimed : [],
        campaign3MaxLvl: Math.max(1, Math.min(10, Number(saved.campaign3MaxLvl) || 1)),
        campaign3Cleared: Array.isArray(saved.campaign3Cleared) ? saved.campaign3Cleared : [],
        campaign3Stars: saved.campaign3Stars && typeof saved.campaign3Stars === "object" ? saved.campaign3Stars : {},
        campaign3Rewards: Array.isArray(saved.campaign3Rewards) ? saved.campaign3Rewards : [],
        campaign3ChestsClaimed: Array.isArray(saved.campaign3ChestsClaimed) ? saved.campaign3ChestsClaimed : [],
        activeTitle: String(saved.activeTitle || ""),
        trophies: Math.max(0, Number(saved.trophies) || 0),
        claimedRewards: Array.isArray(saved.claimedRewards) ? saved.claimedRewards : [],
        cardBack: typeof saved.cardBack === "string" && CARD_BACKS.some(cb => cb.id === saved.cardBack) ? saved.cardBack : "classic",
        profileBanner: typeof saved.profileBanner === "string" ? saved.profileBanner : "default",
        avatarFrame: typeof saved.avatarFrame === "string" ? saved.avatarFrame : "none",
        tokens: saved.tokens && typeof saved.tokens === "object"
          ? {
              common: Math.max(0, Math.floor(Number(saved.tokens.common) || 0)),
              rare: Math.max(0, Math.floor(Number(saved.tokens.rare) || 0)),
              epic: Math.max(0, Math.floor(Number(saved.tokens.epic) || 0)),
              mythic: Math.max(0, Math.floor(Number(saved.tokens.mythic) || 0)),
              legendary: Math.max(0, Math.floor(Number(saved.tokens.legendary) || 0))
            }
          : { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 },
        caseInventory: saved.caseInventory && typeof saved.caseInventory === "object"
          ? {
              common: Math.max(0, Math.floor(Number(saved.caseInventory.common) || 0)),
              rare: Math.max(0, Math.floor(Number(saved.caseInventory.rare) || 0)),
              epic: Math.max(0, Math.floor(Number(saved.caseInventory.epic) || 0)),
              mythic: Math.max(0, Math.floor(Number(saved.caseInventory.mythic) || 0)),
              legendary: Math.max(0, Math.floor(Number(saved.caseInventory.legendary) || 0))
            }
          : { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 },
        ownedCosmetics: Array.isArray(saved.ownedCosmetics) ? saved.ownedCosmetics : [],
        history: Array.isArray(saved.history) ? saved.history.slice(0, 15) : [],
        elo: (saved.elo !== undefined && saved.elo !== null && Number.isFinite(Number(saved.elo)))
          ? Math.max(100, Math.round(Number(saved.elo)))
          : 1000,
        eloPeak: Math.max(
          (saved.elo !== undefined && saved.elo !== null && Number.isFinite(Number(saved.elo)))
            ? Math.max(100, Math.round(Number(saved.elo)))
            : 1000,
          (saved.eloPeak !== undefined && saved.eloPeak !== null && Number.isFinite(Number(saved.eloPeak)))
            ? Math.max(100, Math.round(Number(saved.eloPeak)))
            : 1000
        ),
        rankedWins: Math.max(0, Math.floor(Number(saved.rankedWins) || 0)),
        rankedGames: Math.max(0, Math.floor(Number(saved.rankedGames) || 0)),
        rankedDeck: Array.isArray(saved.rankedDeck)
          ? saved.rankedDeck
              .slice(0, 10)
              .filter(c => c && typeof c === "object" && typeof c.t === "string" && c.t && typeof NAMES !== "undefined" && NAMES[c.t])
              .map(c => ({ t: c.t, r: Math.max(0, Math.min(4, Math.floor(Number(c.r) || 0))), sp: !!(c.sp || (typeof isSp === "function" && isSp(c.t))) }))
          : null,
        rankedDeckUpdatedAt: Math.max(0, Number(saved.rankedDeckUpdatedAt) || 0),
        updatedAt: Number(saved.updatedAt) || 0
      };
    }
  } catch (e) {}
  return { name: "ТИ", crest: 0, banner: 0, profileBanner: "default", avatarFrame: "none", tokens: { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 }, caseInventory: { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 }, ownedCosmetics: [], wins: 0, games: 0, streak: 0, bestHit: 0, cardUsage: {}, campaignMaxLvl: 1, campaignCleared: [], campaignStars: {}, campaignRewards: [], campaignChestsClaimed: [], campaign2MaxLvl: 1, campaign2Cleared: [], campaign2Stars: {}, campaign2Rewards: [], campaign2ChestsClaimed: [], campaign3MaxLvl: 1, campaign3Cleared: [], campaign3Stars: {}, campaign3Rewards: [], campaign3ChestsClaimed: [], activeTitle: "", trophies: 0, claimedRewards: [], cardBack: "classic", history: [], elo: 1000, eloPeak: 1000, rankedWins: 0, rankedGames: 0, rankedDeck: null, rankedDeckUpdatedAt: 0, updatedAt: 0 };
})();
if (window.DCARD_MARKET) window.DCARD_MARKET.ensureProfileEconomy(PROFILE);

function saveProfile() {
  const cIdx = Number.isInteger(PROFILE.crest) ? Math.max(0, Math.min(AVATARS.length - 1, PROFILE.crest)) : 0;
  const bIdx = Number.isInteger(PROFILE.banner) ? Math.max(0, Math.min(PL_BANNERS.length - 1, PROFILE.banner)) : 0;
  PROFILE.crest = cIdx;
  PROFILE.banner = bIdx;
  PROFILE.avatarId = (AVATARS[cIdx] && AVATARS[cIdx].id) || "crown";
  PROFILE.bannerId = (PL_BANNERS[bIdx] && PL_BANNERS[bIdx].id) || "obsidian";
  PROFILE.elo = Math.max(100, Math.round(Number.isFinite(Number(PROFILE.elo)) ? Number(PROFILE.elo) : 1000));
  PROFILE.eloPeak = Math.max(PROFILE.elo, Math.round(Number.isFinite(Number(PROFILE.eloPeak)) ? Number(PROFILE.eloPeak) : 1000));
  PROFILE.rankedWins = Math.max(0, Math.floor(Number(PROFILE.rankedWins) || 0));
  PROFILE.rankedGames = Math.max(0, Math.floor(Number(PROFILE.rankedGames) || 0));
  PROFILE.rankedDeckUpdatedAt = Math.max(0, Number(PROFILE.rankedDeckUpdatedAt) || 0);
  if ("campaignWeapons" in PROFILE) delete PROFILE.campaignWeapons;
  if ("campaign3Deck" in PROFILE) delete PROFILE.campaign3Deck;
  PROFILE.updatedAt = Date.now();
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(PROFILE)); } catch (e) {}
  if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.scheduleSave === "function") window.DCARD_CLOUD.scheduleSave();
  if (window.DCARD_NET && typeof window.DCARD_NET.syncMySeatMeta === "function") window.DCARD_NET.syncMySeatMeta();
}

function getPlayerCardBackId() {
  const raw = (typeof PROFILE !== "undefined" && PROFILE && typeof PROFILE.cardBack === "string") ? PROFILE.cardBack.trim() : "";
  if (raw && typeof CARD_BACKS !== "undefined" && Array.isArray(CARD_BACKS) && CARD_BACKS.some(cb => cb.id === raw)) {
    return raw;
  }
  return "classic";
}
window.getPlayerCardBackId = getPlayerCardBackId;

function applyCardBackStyle(el, styleId = null) {
  if (!el || !el.style) return;
  const backId = (styleId && typeof styleId === "string") ? styleId : getPlayerCardBackId();
  let accent = "";
  if (typeof CARD_BACKS !== "undefined" && Array.isArray(CARD_BACKS)) {
    const found = CARD_BACKS.find(cb => cb.id === backId);
    if (found && found.accent) accent = found.accent;
  }
  if (!accent && window.DCARD_MARKET && typeof window.DCARD_MARKET.getCardBackStyle === "function") {
    const dyn = window.DCARD_MARKET.getCardBackStyle(backId);
    if (dyn && dyn.pal && dyn.pal[0]) accent = dyn.pal[0];
  }
  if (accent && backId !== "classic") {
    el.style.setProperty("--cb-accent", accent);
  } else {
    el.style.removeProperty("--cb-accent");
  }
}
window.applyCardBackStyle = applyCardBackStyle;

function getFavoriteCard() {
  const entries = Object.entries(PROFILE.cardUsage || {}).filter(([k]) => {
    const t = k.split(":")[0];
    return !!(t && typeof NAMES !== "undefined" && NAMES[t]);
  });
  if (!entries.length) return { t: "d", r: 3 };
  entries.sort((a, b) => b[1] - a[1]);
  const [t, rStr] = entries[0][0].split(":");
  const r = parseInt(rStr, 10);
  return { t: t || "d", r: Number.isNaN(r) ? 3 : r };
}

function trackCardPlayed(c) {
  if (!c || !c.t) return;
  const key = `${c.t}:${c.r ?? 0}`;
  PROFILE.cardUsage[key] = (PROFILE.cardUsage[key] || 0) + 1;
  saveProfile();
}

// ===== СИСТЕМА КУБКІВ, 5 ЛІГ ТА «ДОРОГИ ОЛІМПУ» =====
let MATCH_ELIM_ORDER = [];
let _plaqueMaskSeq = 0;

function getLeagueForTrophies(tr = PROFILE.trophies || 0) {
  return TROPHY_LEAGUES.find(l => tr >= l.min && tr <= l.max) || TROPHY_LEAGUES[0];
}

function getNextGloryMilestone(tr = PROFILE.trophies || 0) {
  return GLORY_ROAD_REWARDS.find(m => tr < m.trophies) || null;
}

function getUnclaimedGloryRewards() {
  const tr = PROFILE.trophies || 0;
  const claimed = PROFILE.claimedRewards || [];
  return GLORY_ROAD_REWARDS.filter(m => tr >= m.trophies && !claimed.includes(m.id));
}

function getGloryLockInfo(type, itemId) {
  // 1. Перевірка Дороги Олімпу
  const m = GLORY_ROAD_REWARDS.find(r => r.type === type && r.itemId === itemId);
  if (m) {
    const unlocked = (PROFILE.claimedRewards || []).includes(m.id);
    return { locked: !unlocked, source: "glory", req: m.trophies, milestone: m, badge: `${m.trophies} ${UI_IC.trophy}` };
  }
  // 2. Перевірка нагород кампанії «Шлях Арен» (Глава I та Глава II: аватари, щити, плашки, рамки, сорочки, титули)
  if (typeof CAMPAIGN_CHAPTER_1 !== "undefined") {
    const campNode = CAMPAIGN_CHAPTER_1.find(n =>
      (n.rewardType === type && n.rewardId === itemId) ||
      (type === "title" && n.bonusTitleId === itemId) ||
      (type === "profileBanner" && n.bonusBannerId === itemId)
    );
    if (campNode) {
      const cleared = PROFILE.campaignCleared || [];
      const unlocked = cleared.includes(campNode.lvl);
      const shortBadge = campNode.isSide ? `${UI_IC.star} Таємн.` : `Рів. ${campNode.lvl}`;
      return { locked: !unlocked, source: "campaign", req: campNode.lvl, campNode, badge: shortBadge };
    }
  }
  if (typeof CAMPAIGN_CHAPTER_2 !== "undefined") {
    const camp2Node = CAMPAIGN_CHAPTER_2.find(n =>
      (n.rewardType === type && n.rewardId === itemId) ||
      (type === "cardBack" && n.bonusCardBackId === itemId) ||
      (type === "title" && n.bonusTitleId === itemId) ||
      (type === "banner" && n.bonusBannerId === itemId)
    );
    if (camp2Node) {
      const cleared2 = PROFILE.campaign2Cleared || [];
      const unlocked = cleared2.includes(camp2Node.lvl) || (PROFILE.ownedCosmetics || []).includes(itemId);
      const shortBadge = camp2Node.isSide ? `Гл.II · Таємн.` : `Гл.II · Рів.${camp2Node.lvl}`;
      return { locked: !unlocked, source: "campaign2", req: camp2Node.lvl, campNode: camp2Node, badge: shortBadge };
    }
  }
  if (typeof CAMPAIGN_CHAPTERS_META !== "undefined" && CAMPAIGN_CHAPTERS_META[2]) {
    const ch2Chest = (CAMPAIGN_CHAPTERS_META[2].chests || []).find(ch =>
      (type === "avatarFrame" && ch.frameId === itemId) ||
      (type === "banner" && ch.bannerId === itemId) ||
      (type === "title" && ch.titleId === itemId)
    );
    if (ch2Chest) {
      const claimed2 = PROFILE.campaign2ChestsClaimed || [];
      const unlocked = claimed2.includes(ch2Chest.id) || (PROFILE.ownedCosmetics || []).includes(itemId);
      return { locked: !unlocked, source: "campaign2_chest", req: ch2Chest.req, chest: ch2Chest, badge: `Гл.II · ${ch2Chest.req}${UI_IC.star}` };
    }
  }
  if (typeof CAMPAIGN_CHAPTER_3 !== "undefined") {
    const camp3Node = CAMPAIGN_CHAPTER_3.find(n =>
      (n.rewardType === type && n.rewardId === itemId) ||
      (type === "title" && n.bonusTitleId === itemId) ||
      (type === "cardBack" && n.bonusCardBackId === itemId)
    );
    if (camp3Node) {
      const cleared3 = PROFILE.campaign3Cleared || [];
      const unlocked = cleared3.includes(camp3Node.lvl) || (PROFILE.ownedCosmetics || []).includes(itemId);
      return { locked: !unlocked, source: "campaign3", req: camp3Node.lvl, campNode: camp3Node, badge: `Гл.III · Рів.${camp3Node.lvl}` };
    }
  }
  if (typeof CAMPAIGN_CHAPTERS_META !== "undefined" && CAMPAIGN_CHAPTERS_META[3]) {
    const ch3Chest = (CAMPAIGN_CHAPTERS_META[3].chests || []).find(ch =>
      (type === "title" && ch.titleId === itemId) ||
      (type === "banner" && ch.bannerId === itemId)
    );
    if (ch3Chest) {
      const claimed3 = PROFILE.campaign3ChestsClaimed || [];
      const unlocked = claimed3.includes(ch3Chest.id) || (PROFILE.ownedCosmetics || []).includes(itemId);
      return { locked: !unlocked, source: "campaign3_chest", req: ch3Chest.req, chest: ch3Chest, badge: `Гл.III · ${ch3Chest.req}${UI_IC.star}` };
    }
  }
  // 3. Перевірка косметики Ринку (кейси та вітрина дня)
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.isMarketLocked === "function") {
    const ml = window.DCARD_MARKET.isMarketLocked(type, itemId);
    if (ml) return ml;
  }
  return { locked: false, source: null, req: 0, milestone: null, campNode: null, badge: "" };
}

function sanitizeLockedProfileCosmetics() {
  let changed = false;
  const cleared = Array.isArray(PROFILE.campaignCleared) ? PROFILE.campaignCleared : [];
  if (typeof CAMPAIGN_CHAPTER_1 !== "undefined") {
    const validCampaignRewards = CAMPAIGN_CHAPTER_1
      .filter(n => cleared.includes(n.lvl))
      .map(n => n.rewardId);
    const prevR = Array.isArray(PROFILE.campaignRewards) ? PROFILE.campaignRewards : [];
    const filtered = prevR.filter(id => validCampaignRewards.includes(id));
    validCampaignRewards.forEach(id => { if (!filtered.includes(id)) filtered.push(id); });
    if (filtered.length !== prevR.length || filtered.some((v, i) => v !== prevR[i])) {
      PROFILE.campaignRewards = filtered;
      changed = true;
    }
  }
  const curAv = AVATARS[PROFILE.crest || 0];
  if (curAv && getGloryLockInfo("avatar", curAv.id).locked) {
    const firstFree = AVATARS.findIndex(a => !getGloryLockInfo("avatar", a.id).locked);
    PROFILE.crest = firstFree >= 0 ? firstFree : 0;
    changed = true;
  }
  const curBn = PL_BANNERS[PROFILE.banner || 0];
  if (curBn && getGloryLockInfo("banner", curBn.id).locked) {
    const firstFree = PL_BANNERS.findIndex(b => !getGloryLockInfo("banner", b.id).locked);
    PROFILE.banner = firstFree >= 0 ? firstFree : 0;
    changed = true;
  }
  if (PROFILE.cardBack && getGloryLockInfo("cardBack", PROFILE.cardBack).locked) {
    PROFILE.cardBack = "classic";
    changed = true;
  }
  if (PROFILE.activeTitle) {
    const tObj = PROFILE_TITLES.find(t => t.name === PROFILE.activeTitle);
    if (tObj && getGloryLockInfo("title", tObj.id).locked) {
      PROFILE.activeTitle = "";
      changed = true;
    }
  }
  if (PROFILE.profileBanner && PROFILE.profileBanner !== "default" && getGloryLockInfo("profileBanner", PROFILE.profileBanner).locked) {
    PROFILE.profileBanner = "default";
    changed = true;
  }
  if (PROFILE.avatarFrame && PROFILE.avatarFrame !== "none" && getGloryLockInfo("avatarFrame", PROFILE.avatarFrame).locked) {
    PROFILE.avatarFrame = "none";
    changed = true;
  }
  if (changed) saveProfile();
}
sanitizeLockedProfileCosmetics();

function applyTrophyResult(mode, opts = {}) {
  const before = Math.max(0, Number(PROFILE.trophies) || 0);
  let baseDelta = 0;
  let streakBonus = 0;
  let newbieShield = false;

  if (mode === "tournament") {
    if (opts.tourOutcome === "champion") baseDelta = 65;
    else if (opts.tourOutcome === "finalist") baseDelta = 25;
    else baseDelta = -10;
  } else {
    const cnt = opts.playersCount || 2;
    const place = opts.place || 2;
    if (cnt === 2) {
      baseDelta = place === 1 ? 20 : -12;
    } else if (cnt === 3) {
      baseDelta = place === 1 ? 30 : place === 2 ? 8 : -14;
    } else {
      baseDelta = place === 1 ? 40 : place === 2 ? 15 : place === 3 ? -5 : -15;
    }
  }

  // Бонус +5 кубків за серію від 2 перемог поспіль
  if (opts.wonMatch && (PROFILE.streak || 0) >= 2) {
    streakBonus = 5;
  }

  let totalDelta = baseDelta + streakBonus;

  // Захист новачка: поки trophies < 200, кубки при поразці не віднімаються
  if (totalDelta < 0 && before < 200) {
    totalDelta = 0;
    newbieShield = true;
  }

  const after = Math.max(0, before + totalDelta);
  const realDelta = after - before;
  PROFILE.trophies = after;
  saveProfile();

  return { before, after, delta: realDelta, baseDelta, streakBonus, newbieShield };
}

function buildTrophyDeltaHtml(res) {
  if (!res) return "";
  if (res.newbieShield) {
    return `
      <div class="mtd-badge shield">
        <span class="mtd-ico">${UI_IC.shield}</span>
        <span class="mtd-val">0 ${UI_IC.trophy}</span>
        <span class="mtd-note">Захист новачка (&lt; 200 ${UI_IC.trophy})</span>
      </div>`;
  }
  const pos = res.delta > 0;
  const zero = res.delta === 0;
  const cls = pos ? "pos" : zero ? "neu" : "neg";
  const sign = pos ? "+" : "";
  const extra = res.streakBonus > 0 ? `<span class="mtd-note">${UI_IC.fire} Серія +${res.streakBonus} ${UI_IC.trophy}</span>` : "";
  return `
    <div class="mtd-badge ${cls}">
      <span class="mtd-val">${sign}${res.delta} ${UI_IC.trophy}</span>
      ${extra}
    </div>`;
}

// ===== РЕЙТИНГОВИЙ РЕЖИМ (ELO, КОЛОДА 25 БАЛІВ, ЦИКЛИ ВИСНАЖЕННЯ) =====
let RANKED_MODE = false;
let RANKED_OPP_ELO = 1000;
let _rkSvgSeq = 0;

function rkNextSvgId(prefix) {
  _rkSvgSeq = (_rkSvgSeq + 1) % 1000000;
  return `${prefix}_${_rkSvgSeq}`;
}

function buildRkShieldSvg(size = 20) {
  const g1 = rkNextSvgId("rkShBg");
  const g2 = rkNextSvgId("rkShRim");
  return `<svg class="ui-svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="55%" stop-color="#4f6fd8"/><stop offset="100%" stop-color="#1e2a5a"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#d4a24a"/></linearGradient></defs><path d="M12 2.2L4.2 5.4v5.9c0 5 3.3 8.9 7.8 10.7 4.5-1.8 7.8-5.7 7.8-10.7V5.4L12 2.2z" fill="url(#${g1})" stroke="url(#${g2})" stroke-width="1.5" stroke-linejoin="round"/><polygon points="12,6.6 13.5,10.2 17.3,10.6 14.4,13.1 15.3,16.8 12,14.8 8.7,16.8 9.6,13.1 6.7,10.6 10.5,10.2" fill="#f8fafc" fill-opacity="0.92"/></svg>`;
}

function buildRkLadderIconSvg() {
  const g1 = rkNextSvgId("rkLadG");
  return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="55%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#d4a24a"/></linearGradient></defs><path d="M12 2.5L5.2 5.4v5.5c0 4.5 2.9 8.1 6.8 9.8 3.9-1.7 6.8-5.3 6.8-9.8V5.4L12 2.5z" fill="currentColor" fill-opacity="0.16" stroke="url(#${g1})" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.6 18.8C4.8 16.5 3.6 12.6 4.4 8.5M16.4 18.8c2.8-2.3 4-6.2 3.2-10.3" fill="none" stroke="url(#${g1})" stroke-width="1.35" stroke-linecap="round"/><polygon points="12,6.8 13.3,9.9 16.6,10.3 14.1,12.5 14.8,15.7 12,14 9.2,15.7 9.9,12.5 7.4,10.3 10.7,9.9" fill="url(#${g1})"/></svg>`;
}

function buildRkDeckArtSvg() {
  const gCard = rkNextSvgId("rkDkC");
  const gGold = rkNextSvgId("rkDkG");
  const gScr = rkNextSvgId("rkDkS");
  return `<svg class="ui-svg rk-deck-svg" viewBox="0 0 84 64" aria-hidden="true"><defs><linearGradient id="${gCard}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b5399"/><stop offset="100%" stop-color="#111834"/></linearGradient><linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d4a24a"/><stop offset="100%" stop-color="#8b5e1a"/></linearGradient><linearGradient id="${gScr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f3ead6"/><stop offset="100%" stop-color="#c4ad80"/></linearGradient></defs><g transform="rotate(-14 30 34)"><rect x="14" y="10" width="24" height="34" rx="4" fill="url(#${gCard})" stroke="url(#${gGold})" stroke-width="1.4"/><polygon points="26,20 30,27 26,34 22,27" fill="#93c5fd" fill-opacity="0.72"/></g><g transform="rotate(11 44 34)"><rect x="34" y="10" width="24" height="34" rx="4" fill="url(#${gCard})" stroke="url(#${gGold})" stroke-width="1.4"/><circle cx="46" cy="27" r="5" fill="none" stroke="#fde047" stroke-width="1.4"/><circle cx="46" cy="27" r="2" fill="#fde047"/></g><g><rect x="24" y="6" width="26" height="36" rx="4.5" fill="url(#${gCard})" stroke="url(#${gGold})" stroke-width="1.7"/><path d="M37 14l4.5 9.5L37 33l-4.5-9.5z" fill="#e0e7ff" fill-opacity="0.9"/><path d="M37 17.5l2.2 6-2.2 6-2.2-6z" fill="#60a5fa"/></g><g transform="translate(46 28)"><rect x="4" y="8" width="26" height="19" rx="3" fill="url(#${gScr})" stroke="#78350f" stroke-width="1.2"/><rect x="1" y="6" width="5" height="23" rx="2.5" fill="url(#${gGold})" stroke="#78350f" stroke-width="1"/><rect x="28" y="6" width="5" height="23" rx="2.5" fill="url(#${gGold})" stroke="#78350f" stroke-width="1"/><line x1="9.5" y1="14" x2="24.5" y2="14" stroke="#6b4512" stroke-width="1.5" stroke-linecap="round"/><line x1="9.5" y1="18.5" x2="22" y2="18.5" stroke="#6b4512" stroke-width="1.4" stroke-linecap="round"/><line x1="9.5" y1="23" x2="18" y2="23" stroke="#6b4512" stroke-width="1.3" stroke-linecap="round"/></g></svg>`;
}

function buildEloDeltaHtml(eloRes) {
  if (!eloRes) return "";
  const pos = eloRes.delta > 0;
  const zero = eloRes.delta === 0;
  const cls = pos ? "pos" : zero ? "neu" : "neg";
  const sign = pos ? "+" : "";
  const lg = (window.DCARD_RANKED && typeof window.DCARD_RANKED.getEloLeague === "function")
    ? window.DCARD_RANKED.getEloLeague(eloRes.after)
    : null;
  const ic = (window.DCARD_RANKED && typeof window.DCARD_RANKED.eloIconSvg === "function")
    ? window.DCARD_RANKED.eloIconSvg(18)
    : buildRkShieldSvg(18);
  const note = lg ? `${cxEscHtml(lg.name)} · ${eloRes.after} ELO` : `${eloRes.after} ELO`;
  return `
    <div class="mtd-badge mtd-elo ${cls}">
      <span class="mtd-ico">${ic}</span>
      <span class="mtd-val">${sign}${eloRes.delta} ELO</span>
      <span class="mtd-note">${note}</span>
    </div>`;
}

function settleRankedElo(won, isDraw = false) {
  const before = Math.max(100, Math.round(Number.isFinite(Number(PROFILE.elo)) ? Number(PROFILE.elo) : 1000));
  let delta = 0;
  if (!isDraw) {
    if (window.DCARD_RANKED && typeof window.DCARD_RANKED.calcEloDelta === "function") {
      delta = Math.round(Number(window.DCARD_RANKED.calcEloDelta(before, RANKED_OPP_ELO || 1000, !!won)) || 0);
    } else {
      delta = won ? 25 : -20;
    }
  }
  const after = Math.max(100, before + delta);
  const actualDelta = after - before;
  PROFILE.elo = after;
  PROFILE.eloPeak = Math.max(PROFILE.eloPeak || 1000, after);
  PROFILE.rankedGames = (PROFILE.rankedGames || 0) + 1;
  if (won) PROFILE.rankedWins = (PROFILE.rankedWins || 0) + 1;
  saveProfile();
  if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.syncProfileToCloud === "function") {
    window.DCARD_CLOUD.syncProfileToCloud();
  }
  return { before, after, delta: actualDelta, rawDelta: delta };
}

function getCardVariants() {
  const seen = new Set();
  const out = [];
  if (typeof CODEX_ENTRIES !== "undefined" && Array.isArray(CODEX_ENTRIES)) {
    CODEX_ENTRIES.forEach(entry => {
      if (!entry || !entry.t || typeof NAMES === "undefined" || !NAMES[entry.t]) return;
      const sp = entry.cat === "spec" || isSp(entry.t);
      const cat = sp ? "spec" : ((entry.cat === "heal" || HEAL_CARDS.includes(entry.t)) ? "heal" : "dmg");
      const r = Math.max(0, Math.min(4, Number(entry.r) || 0));
      const key = `${entry.t}:${r}:${sp ? 1 : 0}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ t: entry.t, r, sp, cat });
    });
  }
  if (Array.isArray(SPEC_POOL)) {
    SPEC_POOL.forEach(t => {
      if (!NAMES[t]) return;
      const already = out.some(v => v.t === t && v.sp);
      if (!already) {
        const r = (t === "e" || t === "c" || t === "N" || t === "Ψ" || t === "Π") ? 4 : (t === "Σ" || t === "Θ" || t === "Λ" || t === "Ξ") ? 3 : 2;
        out.push({ t, r, sp: true, cat: "spec" });
      }
    });
  }
  return out;
}

function sortRankedHand(cards) {
  const list = (cards || []).map(c => ({
    t: c.t,
    r: Math.max(0, Math.min(4, Number(c.r) || 0)),
    sp: !!(c.sp || isSp(c.t))
  }));
  const catOrder = (c) => (c.sp || isSp(c.t)) ? 2 : (HEAL_CARDS.includes(c.t) ? 1 : 0);
  list.sort((a, b) => catOrder(a) - catOrder(b) || a.r - b.r);
  return list;
}

function buildRankedTempHand(player) {
  if (!player || !Array.isArray(player.hand) || !player.hand.length) return [];
  const variants = getCardVariants();
  return player.hand.map(orig => {
    const r = Math.max(0, Math.min(4, Number(orig.r) || 0));
    const origIsSp = !!(orig.sp || isSp(orig.t));
    if (origIsSp) {
      if (player.rankedSpecUsed) {
        const dmgPool = variants.filter(v => !v.sp && v.cat === "dmg" && v.r === r);
        const pick = dmgPool.length ? dmgPool[rnd(dmgPool.length)] : { t: "d", r };
        return { t: pick.t, r, sp: false };
      }
      const spPool = SPEC_POOL.filter(t => t !== orig.t && t !== "Π" && t !== "w");
      const pickT = spPool.length ? spPool[rnd(spPool.length)] : orig.t;
      return { t: pickT, r, sp: true };
    }
    const cat = HEAL_CARDS.includes(orig.t) ? "heal" : "dmg";
    let pool = variants.filter(v => !v.sp && v.cat === cat && v.r === r && v.t !== orig.t);
    if (!pool.length) pool = variants.filter(v => !v.sp && v.cat === cat && v.r === r);
    const pick = pool.length ? pool[rnd(pool.length)] : { t: cat === "heal" ? "h" : "d", r };
    return { t: pick.t, r, sp: false };
  });
}

function applyRankedTempHandSwap(targetIdx) {
  const tp = P[targetIdx];
  if (!tp || !tp.alive || !Array.isArray(tp.hand) || !tp.hand.length) return [];
  if (!Array.isArray(tp.rankedTempRestore)) {
    tp.rankedTempRestore = tp.hand.map(x => Object.assign({}, x));
  }
  const nextHand = buildRankedTempHand(tp);
  tp.hand = nextHand;
  if ((tp.tourIdx ?? targetIdx) === 0) renderHand();
  return nextHand;
}

function restoreRankedTempHandAfterPlay(playerIdx, playedIdx, playedCard) {
  const tp = P[playerIdx];
  if (!RANKED_MODE || !tp || !Array.isArray(tp.rankedTempRestore)) return;
  const saved = tp.rankedTempRestore.map(x => Object.assign({}, x));
  tp.rankedTempRestore = null;
  if (saved.length > 0) {
    let rmIdx = -1;
    if (playedCard && (playedCard.sp || isSp(playedCard.t))) {
      rmIdx = saved.findIndex(x => x.sp || isSp(x.t));
    }
    if (rmIdx < 0 && playedIdx >= 0 && playedIdx < saved.length && !(saved[playedIdx].sp || isSp(saved[playedIdx].t))) {
      rmIdx = playedIdx;
    }
    if (rmIdx < 0) {
      rmIdx = saved.findIndex(x => !(x.sp || isSp(x.t)));
    }
    if (rmIdx < 0) rmIdx = Math.max(0, Math.min(saved.length - 1, playedIdx));
    saved.splice(rmIdx, 1);
  }
  tp.hand = saved;
  pushLog(`${tp.name}: справжня рейтингова колода повертається в руку.`);
}

function startRankedMatch(numPlayers = 2) {
  const k = [2, 3, 4].includes(Number(numPlayers)) ? Number(numPlayers) : 2;
  const rk = window.DCARD_RANKED || null;
  let myDeck = null;
  if (rk && typeof rk.getDeckCards === "function") {
    myDeck = rk.getDeckCards();
    if (typeof rk.validateDeck === "function") {
      const check = rk.validateDeck(myDeck);
      if (!check || !check.valid) {
        myDeck = typeof rk.autoBuildDeck === "function" ? rk.autoBuildDeck() : null;
      }
    }
  }
  if (!Array.isArray(myDeck) || myDeck.length !== 10) {
    myDeck = [
      { t: "d", r: 0, sp: false }, { t: "d", r: 1, sp: false }, { t: "d", r: 2, sp: false },
      { t: "p", r: 0, sp: false }, { t: "p", r: 1, sp: false }, { t: "d", r: 3, sp: false },
      { t: "h", r: 0, sp: false }, { t: "h", r: 1, sp: false }, { t: "g", r: 2, sp: false },
      { t: "s", r: 2, sp: true }
    ];
  }
  const orderedPlayerDeck = sortRankedHand(myDeck);
  const myElo = Math.max(100, Math.round(Number(PROFILE.elo) || 1000));
  const botElos = [];
  const botDecks = [];
  for (let bi = 1; bi < k; bi++) {
    const bElo = Math.max(100, Math.round(myElo + (rnd(161) - 80)));
    botElos.push(bElo);
    let bDeck = (rk && typeof rk.generateBotDeck === "function") ? rk.generateBotDeck(bElo) : null;
    if (!Array.isArray(bDeck) || bDeck.length !== 10) {
      bDeck = orderedPlayerDeck.map(c => Object.assign({}, c));
    }
    botDecks.push(sortRankedHand(bDeck));
  }
  const oppAvgElo = botElos.length
    ? Math.round(botElos.reduce((acc, v) => acc + v, 0) / botElos.length)
    : myElo;

  isPaused = false;
  TOUR = null;
  CAMPAIGN = null;
  start(k, null, null, {
    decks: [orderedPlayerDeck, ...botDecks],
    oppAvgElo,
    botElos
  });
}

// ===== ПОВНІ НАЛАШТУВАННЯ ГРАФІКИ ТА ПРОДУКТИВНОСТІ (localStorage) =====
const SETTINGS_KEY = "dcard_settings_v2";
const GFX_PRESETS = {
  low:  { label: "НИЗЬКА",  fps: 30, blurGlow: false, vfxLevel: "minimal", arenaBgAnim: false, cardIdle: false, mapAnim: false, cine: false },
  med:  { label: "СЕРЕДНЯ", fps: 45, blurGlow: false, vfxLevel: "reduced", arenaBgAnim: true,  cardIdle: true,  mapAnim: false, cine: true  },
  high: { label: "ВИСОКА",  fps: 60, blurGlow: true,  vfxLevel: "full",    arenaBgAnim: true,  cardIdle: true,  mapAnim: true,  cine: true  }
};

function clampFpsVal(v) {
  const n = Number(v);
  if (n === 30 || n === 45 || n === 60) return n;
  if (n <= 35) return 30;
  if (n <= 52) return 45;
  return 60;
}

function defaultSettings() {
  const isMob = window.matchMedia?.("(max-width: 767px)").matches;
  const preset = isMob ? "med" : "high";
  const p = GFX_PRESETS[preset];
  return {
    vm: 50,
    vs: 100,
    mute: false,
    preset,
    fps: p.fps, // За замовчуванням 45 FPS на телефоні (med) та 60 FPS на ПК (high)
    blurGlow: p.blurGlow,
    vfxLevel: p.vfxLevel,
    arenaBgAnim: p.arenaBgAnim,
    gfx: (preset === "low" || preset === "med") ? "perf" : "high",
    particles: p.vfxLevel !== "minimal",
    blur: p.blurGlow,
    glow: p.blurGlow,
    cardIdle: p.cardIdle,
    mapAnim: p.mapAnim,
    shake: true,
    cine: p.cine
  };
}

let SETTINGS = (() => {
  const def = defaultSettings();
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || localStorage.getItem("dcard_settings_v1") || "null");
    if (saved && typeof saved === "object") {
      let preset = ["low", "med", "high", "custom"].includes(saved.preset)
        ? saved.preset
        : (saved.preset === "ultra" ? "high" : (saved.gfx === "perf" ? "med" : def.preset));
      const pDef = GFX_PRESETS[preset] || GFX_PRESETS.high;
      const fps = typeof saved.fps === "number" ? clampFpsVal(saved.fps) : pDef.fps;
      const blurGlow = typeof saved.blurGlow === "boolean"
        ? saved.blurGlow
        : (typeof saved.blur === "boolean" ? saved.blur : pDef.blurGlow);
      const vfxLevel = ["full", "reduced", "minimal"].includes(saved.vfxLevel)
        ? saved.vfxLevel
        : (saved.particles === false ? "minimal" : pDef.vfxLevel);
      const arenaBgAnim = typeof saved.arenaBgAnim === "boolean" ? saved.arenaBgAnim : pDef.arenaBgAnim;
      return {
        vm: typeof saved.vm === "number" ? Math.max(0, Math.min(100, saved.vm)) : def.vm,
        vs: typeof saved.vs === "number" ? Math.max(0, Math.min(100, saved.vs)) : def.vs,
        mute: !!saved.mute,
        preset,
        fps,
        blurGlow,
        vfxLevel,
        arenaBgAnim,
        gfx: (preset === "low" || preset === "med" || !blurGlow) ? "perf" : "high",
        particles: vfxLevel !== "minimal",
        blur: blurGlow,
        glow: blurGlow,
        cardIdle: typeof saved.cardIdle === "boolean" ? saved.cardIdle : pDef.cardIdle,
        mapAnim: typeof saved.mapAnim === "boolean" ? saved.mapAnim : pDef.mapAnim,
        shake: saved.shake !== false,
        cine: typeof saved.cine === "boolean" ? saved.cine : pDef.cine
      };
    }
  } catch (e) {}
  return def;
})();
window.SETTINGS = SETTINGS;

function saveSettings() {
  window.SETTINGS = SETTINGS;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SETTINGS)); } catch (e) {}
}

function syncArenaRingAnimation() {
  const ringSvg = $("ring");
  if (!ringSvg || typeof ringSvg.pauseAnimations !== "function") return;
  try {
    const inMatch = document.body && document.body.classList.contains("in-active-match");
    if (document.hidden || !SETTINGS.arenaBgAnim || !inMatch) ringSvg.pauseAnimations();
    else ringSvg.unpauseAnimations();
  } catch (_) {}
}

function applySettings() {
  window.SETTINGS = SETTINGS;
  SETTINGS.fps = clampFpsVal(SETTINGS.fps);
  SETTINGS.blur = !!SETTINGS.blurGlow;
  SETTINGS.glow = !!SETTINGS.blurGlow;
  SETTINGS.particles = SETTINGS.vfxLevel !== "minimal";

  VOL.m = SETTINGS.vm / 100;
  VOL.s = SETTINGS.vs / 100;
  mute = !!SETTINGS.mute;
  if (typeof setVol === "function") setVol();

  if (window.FrameLimiter) {
    FrameLimiter.setTargetFps(SETTINGS.fps);
  }

  SETTINGS.gfx = (SETTINGS.preset === "low" || SETTINGS.preset === "med" || !SETTINGS.blurGlow || SETTINGS.vfxLevel !== "full") ? "perf" : "high";
  const b = document.body.classList;
  b.toggle("gfx-perf", SETTINGS.gfx === "perf");
  b.toggle("perf-no-blur", !SETTINGS.blurGlow);
  b.toggle("gfx-no-blur", !SETTINGS.blurGlow);
  b.toggle("gfx-no-glow", !SETTINGS.blurGlow);
  b.toggle("gfx-no-particles", SETTINGS.vfxLevel === "minimal");
  b.toggle("perf-vfx-reduced", SETTINGS.vfxLevel === "reduced");
  b.toggle("perf-no-arena-anim", !SETTINGS.arenaBgAnim);
  b.toggle("gfx-no-card-idle", !SETTINGS.cardIdle);
  b.toggle("gfx-no-map-anim", !SETTINGS.mapAnim);
  b.toggle("gfx-no-cine", !SETTINGS.cine);
  b.toggle("no-shake", !SETTINGS.shake);

  syncArenaRingAnimation();

  const campOv = $("campaign-ov");
  if (campOv) {
    campOv.classList.toggle("cf-lite-mode", !SETTINGS.mapAnim || SETTINGS.preset === "low");
  }

  if ($("vm")) $("vm").value = SETTINGS.vm;
  if ($("vs")) $("vs").value = SETTINGS.vs;
  if ($("vmute")) $("vmute").innerHTML = mute ? `${UI_IC.sndOff} Звук вимкнено` : `${UI_IC.sndOn} Звук увімкнено`;
  if ($("btn-mute")) $("btn-mute").innerHTML = mute ? UI_IC.sndOff : UI_IC.sndOn;
}

function openSettings() {
  const ov = $("settings-ov");
  if (!ov) return;
  syncSettingsUI();
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  document.body.classList.add("settings-open");
  snd("swap");
}

function closeSettings() {
  const ov = $("settings-ov");
  if (!ov || !ov.classList.contains("open")) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  document.body.classList.remove("settings-open");
  snd("throw");
}

function syncSettingsUI() {
  const vm = $("set-vm"), vs = $("set-vs");
  if (vm) { vm.value = SETTINGS.vm; if ($("set-vm-val")) $("set-vm-val").textContent = SETTINGS.vm + "%"; }
  if (vs) { vs.value = SETTINGS.vs; if ($("set-vs-val")) $("set-vs-val").textContent = SETTINGS.vs + "%"; }
  const mBtn = $("set-mute-btn");
  if (mBtn) {
    mBtn.innerHTML = SETTINGS.mute ? `${UI_IC.sndOff} Вимкнено` : `${UI_IC.sndOn} Увімкнено`;
    mBtn.classList.toggle("act", !SETTINGS.mute);
  }
  const setChk = (id, val) => { const el = $(id); if (el) el.checked = !!val; };
  setChk("set-blur-glow", SETTINGS.blurGlow);
  setChk("set-arena-anim", SETTINGS.arenaBgAnim);
  setChk("set-shake-gfx", SETTINGS.shake);
  setChk("set-shake-chk", SETTINGS.shake);
  setChk("set-card-idle", SETTINGS.cardIdle);
  setChk("set-map-anim", SETTINGS.mapAnim);
  setChk("set-cine", SETTINGS.cine);

  document.querySelectorAll("#set-fps-group [data-fps]").forEach(btn => {
    btn.classList.toggle("act", Number(btn.getAttribute("data-fps")) === SETTINGS.fps);
  });
  const fpsBadge = $("set-fps-badge");
  if (fpsBadge) fpsBadge.textContent = SETTINGS.fps + " FPS";

  document.querySelectorAll("#set-vfx-group [data-vfx]").forEach(btn => {
    btn.classList.toggle("act", btn.getAttribute("data-vfx") === SETTINGS.vfxLevel);
  });

  document.querySelectorAll("#set-preset-grid [data-preset]").forEach(btn => {
    btn.classList.toggle("act", btn.getAttribute("data-preset") === SETTINGS.preset);
  });
  const badge = $("set-preset-badge");
  if (badge) {
    badge.textContent = GFX_PRESETS[SETTINGS.preset]?.label || "ВЛАСНІ";
  }
  setChk("pause-sfx-toggle", !SETTINGS.mute);
  setChk("pause-vfx-toggle", SETTINGS.vfxLevel !== "minimal");
}

window.getPauseMatchContext = function () {
  const ar = (typeof CUR_ARENA !== "undefined" && CUR_ARENA) ? CUR_ARENA : null;
  const rawRule = ar ? (ar.shortRule || ar.rule || "") : "";
  const cleanRule = String(rawRule).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const isOnline = !!(window.NET && window.NET.active);
  const isRanked = !!RANKED_MODE || !!(isOnline && window._ACTIVE_ONLINE_RANKED === true);
  const isTournament = !!(typeof TOUR !== "undefined" && TOUR);
  const sfxEnabled = !(typeof SETTINGS !== "undefined" && SETTINGS.mute);
  const vfxEnabled = (typeof SETTINGS === "undefined") ? true : (SETTINGS.vfxLevel !== "minimal");
  return {
    arenaName: (ar && ar.name) ? ar.name : "Класична Арена",
    arenaRule: cleanRule,
    isRanked,
    isTournament,
    isOnline,
    sfxEnabled,
    vfxEnabled
  };
};

window.setPauseQuickSetting = function (key, enabled) {
  if (typeof SETTINGS === "undefined") return;
  const on = !!enabled;
  if (key === "sfx") {
    SETTINGS.mute = !on;
  } else if (key === "vfx") {
    SETTINGS.vfxLevel = on ? "full" : "minimal";
    SETTINGS.particles = on;
    SETTINGS.preset = "custom";
  }
  saveSettings();
  applySettings();
  syncSettingsUI();
  if (!SETTINGS.mute && typeof snd === "function") snd("throw");
};

(function initSettingsEvents() {
  const fab = $("global-settings-fab");
  if (fab) fab.onclick = (ev) => {
    ev.stopPropagation();
    const ov = $("settings-ov");
    if (ov && ov.classList.contains("open")) closeSettings();
    else openSettings();
  };

  const closeBtn = $("set-close");
  if (closeBtn) closeBtn.onclick = closeSettings;

  const ov = $("settings-ov");
  if (ov) ov.onclick = (ev) => {
    if (ev.target === ov) closeSettings();
  };

  // Перемикач вкладок налаштувань
  const tabsWrap = $("set-tabs");
  if (tabsWrap) {
    tabsWrap.onclick = (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-stab]") : null;
      if (!btn) return;
      const tab = btn.getAttribute("data-stab");
      tabsWrap.querySelectorAll("[data-stab]").forEach(b => b.classList.toggle("act", b === btn));
      document.querySelectorAll("#settings-ov [data-spane]").forEach(p => {
        p.classList.toggle("act", p.getAttribute("data-spane") === tab);
      });
      snd("throw");
    };
  }

  // Ліміт кадрів FPS (30 / 45 / 60)
  const fpsGroup = $("set-fps-group");
  if (fpsGroup) {
    fpsGroup.onclick = (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-fps]") : null;
      if (!btn) return;
      SETTINGS.fps = clampFpsVal(btn.getAttribute("data-fps"));
      saveSettings(); applySettings(); syncSettingsUI();
      snd("throw");
    };
  }

  // Кількість частинок VFX (full / reduced / minimal)
  const vfxGroup = $("set-vfx-group");
  if (vfxGroup) {
    vfxGroup.onclick = (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-vfx]") : null;
      if (!btn) return;
      const lvl = btn.getAttribute("data-vfx");
      if (!["full", "reduced", "minimal"].includes(lvl)) return;
      SETTINGS.vfxLevel = lvl;
      SETTINGS.particles = lvl !== "minimal";
      SETTINGS.preset = "custom";
      saveSettings(); applySettings(); syncSettingsUI();
      snd("throw");
    };
  }

  // Пресети якості графіки (Низька / Середня / Висока)
  const presetGrid = $("set-preset-grid");
  if (presetGrid) {
    presetGrid.onclick = (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-preset]") : null;
      if (!btn) return;
      const key = btn.getAttribute("data-preset");
      const p = GFX_PRESETS[key];
      if (!p) return;
      SETTINGS.preset = key;
      SETTINGS.fps = p.fps;
      SETTINGS.blurGlow = p.blurGlow;
      SETTINGS.blur = p.blurGlow;
      SETTINGS.glow = p.blurGlow;
      SETTINGS.vfxLevel = p.vfxLevel;
      SETTINGS.particles = p.vfxLevel !== "minimal";
      SETTINGS.arenaBgAnim = p.arenaBgAnim;
      SETTINGS.cardIdle = p.cardIdle;
      SETTINGS.mapAnim = p.mapAnim;
      SETTINGS.cine = p.cine;
      saveSettings(); applySettings(); syncSettingsUI();
      snd("swap");
    };
  }

  // Індивідуальні тумблери графіки та камери
  const bindGfxChk = (id, prop, affectsPreset = true) => {
    const el = $(id);
    if (!el) return;
    el.onchange = () => {
      SETTINGS[prop] = !!el.checked;
      if (affectsPreset) SETTINGS.preset = "custom";
      saveSettings(); applySettings(); syncSettingsUI();
      snd("throw");
    };
  };
  bindGfxChk("set-blur-glow", "blurGlow", true);
  bindGfxChk("set-arena-anim", "arenaBgAnim", true);
  bindGfxChk("set-shake-gfx", "shake", false);
  bindGfxChk("set-shake-chk", "shake", false);
  bindGfxChk("set-card-idle", "cardIdle", true);
  bindGfxChk("set-map-anim", "mapAnim", true);
  bindGfxChk("set-cine", "cine", false);

  const vm = $("set-vm");
  if (vm) vm.oninput = () => {
    SETTINGS.vm = parseInt(vm.value, 10) || 0;
    if ($("set-vm-val")) $("set-vm-val").textContent = SETTINGS.vm + "%";
    saveSettings(); applySettings();
  };
  const vs = $("set-vs");
  if (vs) vs.oninput = () => {
    SETTINGS.vs = parseInt(vs.value, 10) || 0;
    if ($("set-vs-val")) $("set-vs-val").textContent = SETTINGS.vs + "%";
    saveSettings(); applySettings();
  };
  const mBtn = $("set-mute-btn");
  if (mBtn) mBtn.onclick = () => {
    SETTINGS.mute = !SETTINGS.mute;
    saveSettings(); applySettings(); syncSettingsUI();
    if (!SETTINGS.mute) snd("throw");
  };

  const defBtn = $("set-reset-defaults");
  if (defBtn) defBtn.onclick = () => {
    SETTINGS = defaultSettings();
    saveSettings(); applySettings(); syncSettingsUI();
    snd("swap");
  };

  const resetBtn = $("set-reset-prof");
  if (resetBtn) resetBtn.onclick = () => {
    if (resetBtn.dataset.confirm !== "1") {
      resetBtn.dataset.confirm = "1";
      resetBtn.textContent = "Точно скинути?";
      setTimeout(() => {
        if (resetBtn) { resetBtn.dataset.confirm = ""; resetBtn.textContent = "Скинути"; }
      }, 3000);
      return;
    }
    resetBtn.dataset.confirm = "";
    resetBtn.textContent = "Скинути";
    PROFILE.wins = 0; PROFILE.games = 0; PROFILE.streak = 0; PROFILE.bestHit = 0; PROFILE.cardUsage = {};
    saveProfile();
    renderBentoHub("Статистику дуелянта скинуто");
    snd("shatter");
  };

  // Клавіша Escape закриває активні модалки або відкриває Паузу під час бою
  window.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape") return;
    // Післяматчевий екран не можна випадково закрити Escape — лише кнопкою «ВИЙТИ»
    if ($("postmatch-ov")?.classList.contains("open")) return;
    if ($("confirm-exit-ov")?.classList.contains("open")) { window.ExitGuard?.closeConfirm(true); return; }
    if ($("reward-reveal-ov")?.classList.contains("open")) { closeRewardRevealModal(); return; }
    if ($("market-ov")?.classList.contains("open")) {
      if (window.DCARD_MARKET && !window.DCARD_MARKET.isOpeningCase()) window.DCARD_MARKET.closeMarketModal();
      return;
    }
    if ($("glory-ov")?.classList.contains("open")) { closeGloryModal(); return; }
    if ($("profile-ov")?.classList.contains("open")) { closeProfileModal(); return; }
    if ($("leaderboard-ov")?.classList.contains("show")) {
      if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.closeLeaderboard === "function") window.DCARD_CLOUD.closeLeaderboard();
      else {
        $("leaderboard-ov").classList.remove("show");
        $("leaderboard-ov").setAttribute("aria-hidden", "true");
      }
      snd("throw");
      return;
    }
    if ($("net-ov")?.classList.contains("show")) {
      if (window.DCARD_NET && typeof window.DCARD_NET.closeNetModal === "function") window.DCARD_NET.closeNetModal(true);
      else {
        $("net-ov").classList.remove("show");
        $("net-ov").setAttribute("aria-hidden", "true");
      }
      snd("throw");
      return;
    }
    if ($("campaign-ov")?.classList.contains("open")) { closeCampaignMap(); return; }
    if ($("settings-ov")?.classList.contains("open")) { closeSettings(); return; }
    if ($("codex-ov")?.classList.contains("open")) {
      $("codex-ov").classList.remove("open");
      $("codex-ov").setAttribute("aria-hidden", "true");
      snd("throw");
      return;
    }
    if ($("pause-ov")?.classList.contains("open")) { window.ExitGuard?.closePause(true); return; }
    if (window.ExitGuard?.isBattleActive()) { window.ExitGuard.openPause(); }
  });
})();

let BENTO_PLAYERS = 2;
let BENTO_TOUR_PLAYERS = 4;
let BENTO_MOIRAI_PLAYERS = 2;

let availableSpecs = []; // Пул для унікальних спецкарт без повторів
let REFORGE_MODE = false;
let ECLIPSE_PHASE = "day";
let ECLIPSE_ROUND = 1;
let ASTRAL_RARITY = 0;
const ASTRAL_META = [
  { name: "Смарагдове сяйво (Зелені)", col: "#3e9b5f", dot: UI_IC.orbGreen },
  { name: "Сапфірове сяйво (Сині)", col: "#3b82c4", dot: UI_IC.orbBlue },
  { name: "Аметистове сяйво (Фіолетові)", col: "#9461c9", dot: UI_IC.orbPurple },
  { name: "Рубінове сяйво (Червоні)", col: "#c4453f", dot: UI_IC.orbRed },
  { name: "Сонячне золото (Легендарні)", col: "#e0b02c", dot: UI_IC.orbGold }
];

function setAstralRarity(rIdx, announce = false) {
  if (!CUR_ARENA || CUR_ARENA.id !== "astral") return;
  ASTRAL_RARITY = ((rIdx % 5) + 5) % 5;
  document.body.classList.remove("ast-r0", "ast-r1", "ast-r2", "ast-r3", "ast-r4");
  document.body.classList.add("ast-r" + ASTRAL_RARITY);
  const meta = ASTRAL_META[ASTRAL_RARITY];
  const pill = $("arena-pill");
  if (pill) {
    pill.className = "show astral";
    pill.style.setProperty("--ast-c", meta.col);
    pill.innerHTML = `<span>${UI_IC.astral}</span><span>Астральний вимір · ${meta.dot} ${R[ASTRAL_RARITY].n}</span><span style="opacity:.85">· +35%</span>`;
    pill.title = `Астральний вимір — Сузір'я Рідкостей: ${meta.name}. Усі карти цієї рідкості отримують +35% сили!`;
  }
  if (announce) {
    snd("swap");
    const st = $("stage");
    if (st && typeof shock === "function" && typeof sparkBurst === "function") {
      const sr = st.getBoundingClientRect();
      const cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
      shock(cx, cy, meta.col, Math.min(sr.width, sr.height) * 0.65);
      sparkBurst(cx, cy, [meta.col, "#ffffff", "#e879f9"], 22, 110);
    }
    pushLog(`Сузір'я змінило колір: ${meta.name} (+35% до сили).`);
  }
  upd();
}

function updateReforgeUI() {
 const bar = $("reforge-bar"), btn = $("btn-reforge"), cnt = $("reforge-cnt");
 if (!bar || !btn || !cnt) return;
 const isForge = !!(CUR_ARENA && CUR_ARENA.id === "forge");
 bar.style.display = isForge ? "flex" : "none";
 if (!isForge) { REFORGE_MODE = false; return; }
 const left = (P[0] && P[0].alive) ? (P[0].reforgeLeft || 0) : 0;
 cnt.textContent = left;
 btn.disabled = left <= 0 || !res;
 if (left <= 0 || !res) REFORGE_MODE = false;
 btn.classList.toggle("active", REFORGE_MODE);
 const h = $("hand");
 if (h) h.classList.toggle("reforge-pick", REFORGE_MODE);
}

if ($("btn-reforge")) {
 $("btn-reforge").onclick = () => {
  if (!CUR_ARENA || CUR_ARENA.id !== "forge" || !P[0] || (P[0].reforgeLeft || 0) <= 0 || !res) return;
  REFORGE_MODE = !REFORGE_MODE;
  updateReforgeUI();
  pushLog(REFORGE_MODE ? "Обери карту в руці, щоб перекувати її на +1 рідкість вище." : "Перековку скасовано.");
 };
}

function executeReforge(pIdx, cardIdx) {
 const p = P[pIdx];
 if (!p || (p.reforgeLeft || 0) <= 0) return false;
 const oldC = p.hand[cardIdx];
 if (!oldC || oldC.pz > 0 || isSp(oldC.t)) return false;

 p.reforgeLeft--;
 const isHeal = HEAL_CARDS.includes(oldC.t);
 let newC;
 if (oldC.r >= 4) {
  newC = Object.assign({}, oldC, { b: (oldC.b || 0) + 8 });
 } else if (oldC.r === 3) {
  const legPool = isHeal ? ["r", "n", "Ω"] : ["k", "b", "o", "v", "9", "ξ", "ω"];
  newC = { t: legPool[rnd(legPool.length)], r: 4 };
 } else {
  const nextR = oldC.r + 1;
  const cat = isHeal ? "heal" : "dmg";
  const candidates = CODEX_ENTRIES.filter(e => e.r === nextR && e.cat === cat && !p.hand.some(h => h.t === e.t && h.r === e.r));
  const pick = candidates.length ? candidates[rnd(candidates.length)] : { t: isHeal ? "h" : "d", r: nextR };
  newC = { t: pick.t, r: pick.r };
 }
 p.hand[cardIdx] = newC;
 if (pIdx === 0) REFORGE_MODE = false;
 updateReforgeUI();
 if (typeof reforgeAnvilFx === "function") reforgeAnvilFx(pIdx, cardIdx, newC);
 pushLog(`${p.name} перековує «${cardName(oldC)}» → «${cardName(newC)}» (${R[newC.r].n}).`);
 return true;
}

function setEclipsePhase(phase, roundInPhase = 1) {
 if (!CUR_ARENA || CUR_ARENA.id !== "eclipse") return;
 ECLIPSE_PHASE = phase;
 document.body.classList.remove("phase-day", "phase-night");
 document.body.classList.add("phase-" + phase);
 CUR_ARENA.healMult = phase === "day" ? 1.25 : 0.75;
 CUR_ARENA.dmgMult = phase === "night" ? 1.25 : 0.75;
 const pill = $("arena-pill");
 if (pill) {
  pill.className = "show eclipse " + phase;
  pill.innerHTML = phase === "day"
   ? `<span>${UI_IC.sun}</span><span>Храм Світил · День (${roundInPhase}/2)</span><span style="opacity:.85">· Хіл +25% / Шкода −25%</span>`
   : `<span>${UI_IC.moon}</span><span>Храм Світил · Ніч (${roundInPhase}/2)</span><span style="opacity:.85">· Шкода +25% / Хіл −25%</span>`;
  pill.title = `Арена «Храм Світил»: День (Хіл +25%, Шкода −25%) / Ніч (Шкода +25%, Хіл −25%)`;
 }
 upd();
}


function rr(minR = 0) {
 let x = Math.random() * 100, s = 0;
 for (let i = 0; i < 5; i++) {
 s += R[i].w;
 if (x < s) return Math.max(minR, i);
 }
 return minR;
}

const DMG_CARDS_ALL = "dfvzxukboaqyjlDACSPWGLIJMOQRUVXYZ790αβγδεζηθικλμνξωΘΨБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ";
const isDamageCardType = t => DMG_CARDS_ALL.includes(t) || t === "p";
const val = (c, h) => {
 const base = val0(c, h);
 const scaled = (c.rarityScale && c.rarityScale > 1 && c.t !== "d" && c.t !== "h") ? Math.ceil(base * c.rarityScale) : base;
 const raw = scaled + (c.b && DMG_CARDS_ALL.includes(c.t) ? c.b : 0);
 return (c.twNerf && c.twNerf < 1) ? Math.max(1, Math.round(raw * c.twNerf)) : raw;
};
function val0(c, ownerHp = 100) {
 const b = R[c.r];
 if (c.t === "d") return b.d;
 if (c.t === "h") return b.h;
 if (c.t === "p") return 15;
 if (c.t === "g") return 20;
 if (c.t === "f") return 34; // Гефест: 34 шкоди + Горіння 7×2 + баф +25%
 if (c.t === "v") return 25; // Сатаня: фіксовано −25 ворогу / +25 собі
 if (c.t === "z") return Math.round(b.d * 0.75);
 if (c.t === "x") return 32; // Танатос: 32 базово / 65 при ≤30 HP + 15 HP за вбивство
 if (c.t === "s") return Math.round(b.d * 0.5);
 if (c.t === "u") return Math.max(0, 100 - ownerHp);
 if (c.t === "k") return 60;
 if (c.t === "b") return 55;
 if (c.t === "r") return 30;
 if (c.t === "i") return 30;
 if (c.t === "o") return 40;
 if (c.t === "a" || c.t === "t") return 30;
 if (c.t === "n") return 40;
 if (c.t === "q") return 22;
 if (c.t === "y") return 14;
 if (c.t === "j") return 18; // Ікло Фафніра: 18 базово / 25 у захисті
 if (c.t === "l") return 22; // Кайдани Фантома: 22 шкоди + блок хілу
 if (c.t === "H") return 18; // Хвиля прибою: +18 HP (+26 при <40 HP)
 if (c.t === "D") return 16; // Праща Давида: −16 HP (−22 якщо у ворога >80 HP)
 if (c.t === "A") return 10; // Смола Аїда: −10 HP + втрата пріоритету
 if (c.t === "C") return c.rolled || 20; // Лезо Хаоса: середнє значення для оцінки ботом до кидку (5–35)
 if (c.t === "S") return c.sisUp ? 13 : 10; // Камінь Сизифа: −10 HP (13 при поверненні)
 if (c.t === "I") return 11;
 if (c.t === "J") return 12;
 if (c.t === "M") return 13;
 if (c.t === "O") return 14;
 if (c.t === "Q") return 15; // Дротик: −15 (−21 якщо ціль під дебафом)
 if (c.t === "R") return 16;
 if (c.t === "U") return 17;
 if (c.t === "V") return 18;
 if (c.t === "X") return 19;
 if (c.t === "Y") return 24; // Подвійний клинок: 2 удари по −12
 if (c.t === "Z") return 23; // Пробійник: −23, ігнорує блок Егіди
 if (c.t === "1") return 9;
 if (c.t === "2") return 11;
 if (c.t === "3") return 14;
 if (c.t === "4") return 16;
 if (c.t === "5") return 17;
 if (c.t === "6") return 13; // Аптечка: +13 (+20 якщо HP < 30)

 if (c.t === "P") return 7; // Жало Скорпіона: −7 HP + отрута −4 на 2 кола
 if (c.t === "F") return 16; // Фіал Асклепія: +16 HP (+21 без дебафів)
 if (c.t === "T") return 10; // Панцир Черепахи: +10 HP + щит −25% вхідної шкоди
 if (c.t === "W") return 21; // Батіг Фурії: −21 HP (−28 якщо отримував шкоду в попередній дуелі)
 if (c.t === "G") return 26; // Колісниця Геліоса: −26 HP + підпал −15
 if (c.t === "L") return 34; // Спис Ахілла: −34 HP (−42 якщо HP < 50)
 if (c.t === "E") return 14; // Прокляття Ереба: −14 HP + зворотне зцілення
 if (c.t === "B") return 28; // Чаша Геби: +28 HP + регенерація +10 на 2 кола
 if (c.t === "K") return 25; // Кров Титана: +25 HP + підсилення карти атаки на +8
 if (c.t === "7") return 20; // Вихор Харибди: −20 HP + половина різниці HP (до +14)
 if (c.t === "8") return 16; // Лоза Діоніса: +16 HP + реген +8×2 кола + −5 атаці ворога
 if (c.t === "9") return 35; // Дестрояр: −35 HP основній цілі (+ −10 HP іншим суперникам при 3–4 гравцях)
 if (c.t === "0") return 30; // Рука Мідаса: −30 HP супернику та +15 HP власнику
 if (c.t === "α") return 11; // Праща Мисливця
 if (c.t === "β") return 12; // Клевок Гарпії
 if (c.t === "γ") return 13; // Удар Праці
 if (c.t === "δ") return 14; // Дротик Пельтаста
 if (c.t === "ε") return 15; // Шрам Найманця
 if (c.t === "ζ") return 17; // Клинок Борея (−21 без статусів на цілі)
 if (c.t === "η") return 19; // Стріла Аполлона (ігнорує легке зниження шкоди)
 if (c.t === "θ") return 22; // Клеймо Мойр (−30 при ≤40 HP цілі)
 if (c.t === "ι") return 24; // Вихор Скілли (+ Дезорієнтація −50% хілу)
 if (c.t === "κ") return 32; // Гнів Ареса (−42 при ≤50 HP власника)
 if (c.t === "λ") return 34; // Молот Тіфону (+12 чистої шкоди при розбитті дебафа)
 if (c.t === "μ") return 28; // Удар Горгони (+ отрута −15×2, віддача −8 HP)
 if (c.t === "ν") return 36; // Кара Вогню (−44 якщо ворог лікувався)
 if (c.t === "ξ") return 45; // Длань Зевса (знімає бафи/щити, −60 при ≥2 статусах)
 if (c.t === "ω") return 40; // Кара Харона (страта при ≤35 HP або крадіжка карти)
 if (c.t === "π") return 8;  // Ячмінь
 if (c.t === "ρ") return 12; // Ромашка
 if (c.t === "σ") return 13; // Корінь Женьшеню
 if (c.t === "τ") return 16; // Ключ Джерела (+6 якщо перша карта здоров'я в бою)
 if (c.t === "υ") return 15; // Крила Зефіра (+7 якщо менше HP, ніж у ворога)
 if (c.t === "φ") return 19; // Дзеркало Нікти (+25% від останнього хілу ворога, макс +10)
 if (c.t === "χ") return 18; // Іскра Гестії (+6×2 реген, без лікування під час Горіння)
 if (c.t === "ψ") return 20; // Квітка Персефони (при ≤45 HP знімає 1 дебаф)
 if (c.t === "Γ") return 17; // Ехо Аркадії (+8 якщо вже атакував цього кола)
 if (c.t === "Δ") return 34; // Жертовний Кубок (−8 HP ворогу наприкінці кола)
 if (c.t === "Φ") return 28; // Кров Саламандри (імунітет до Горіння 2 кола, +10 якщо гориш)
 if (c.t === "Ω") return 35; // Дерево Життя (+12×3 реген + Коріння Життя 1 раз за бій)
 if (c.t === "Σ") return 22; // Дзеркало Нарциса (75% атаки / 100% хілу ворога або +22 HP і +12 броні)
 if (c.t === "Θ") return 22; // Кайдани Кроноса (22 шкоди + Викривлення часу)
 if (c.t === "Λ") return 0;  // Нить Аріадни (−65% шкоди + очищення + +18 HP + заміна карти)
 if (c.t === "Ψ") return 38; // Скипетр Аїда (−15 HP собі, −38 HP цілі, +15 при ≤35 HP)
 if (c.t === "Π") return 15; // Колесо Фортуни (нова рука + 15 до першої дії)
 if (c.t === "Ξ") return 20; // Тінь Гермеса (65% ухилення + контратака 20 / 35% +15 HP)
 if (c.t === "Υ") return 30; // Пісня Сирен (крадіжка хілу/захисту або 30 прямої шкоди)
 if (c.t === "Χ") return 39; // Паща Цербера (3 укуси по 13 = 39)
 if (c.t === "Б") return 11; // Бронзовий Спис
 if (c.t === "Д") return 12; // Стріла Артеміди
 if (c.t === "Г") return 13; // Удар Гопліта
 if (c.t === "П") return 9;  // Праща Пастуха (12 якщо ходиш першим)
 if (c.t === "Ц") return 8;  // Укус Цербера (+ Кровотеча −4×2)
 if (c.t === "Ж") return 10; // Іскра Гефеста (+3 по активному щиту)
 if (c.t === "Ш") return 9;  // Хвиля Посейдона (знімає 1 позитивний ефект)
 if (c.t === "Ю") return 10; // Вітер Борея (−30% лікування ворога в цьому раунді)
 if (c.t === "Ф") return 11; // Прах Фенікса (11 / 18 при <40 HP)
 if (c.t === "Й") return 20; // Кров Горгони (20 + детонація ×2 отрути/кровотечі)
 if (c.t === "И") return 15; // Гнів Немезиди (15 + відплата до +12 за минулий раунд)
 if (c.t === "Ч") return c.rolled || 19; // Кості Долі (10–28, дубль: 28 + 6 HP)
 if (c.t === "Щ") return 25; // Мінос (25 / 35 якщо у ворога більше карт лікування)
 if (c.t === "Я") return 20; // Попіл Трої (20 + 5 за кожну зіграну карту ворога, макс +15)
 if (c.t === "Ї") return 21; // Спис Афіни (21 + розвідка 2 карт ворога)
 if (c.t === "Л") return 19; // Лабіринт Дедала (19 + сліпий випадковий хід ворога)
 if (c.t === "Є") return c.rolled || 35; // Пандора (25–45 + 3 випадкові ефекти хаосу)
 if (c.t === "Ґ") return Math.min(55, 30 + (c.heliosStacks || 0) * 5); // Геліос (30 + 5 щораунду в руці, макс 55)
 if (c.t === "б") return 10; // Подорожник (+10 / +14 після шкоди минулого кола)
 if (c.t === "г") return 9;  // Бинт легіонера (+9 HP + 4 тимч. щит)
 if (c.t === "д") return 8;  // Фляга мандрівника (+8 HP + 5 відкладеного без регену)
 if (c.t === "ж") return 10; // Медовий пряник (+10 + 2 за кожен зіграний хіл)
 if (c.t === "з") return 11; // Джерельна роса (+11 HP, дебафи −1 коло)
 if (c.t === "и") return 14; // Амулет Скарабея (+14 HP + 7/14 щита)
 if (c.t === "й") return 12; // Лісовий мох (+12 HP + 11 якщо без шкоди за коло)
 if (c.t === "л") return 19; // Поцілунок Валькірії (+19 / +29 при <35 HP + +5 атаці)
 if (c.t === "м") return 18; // Папороть-квітка (+18 HP + апгрейд зеленої/синьої карти)
 if (c.t === "п") return 26; // Серце Голема (+26 HP + Кам'яна шкіра −5 на 2 кола)
 if (c.t === "ф") return 25; // Кров Дракона (+25 HP + наступний хіл ×1.5)
 if (c.t === "ц") return 27; // Благословення Перуна (+27 HP + +10 найслабшій атаці)
 if (c.t === "ч") return 42; // Яблука Ідунн (+42 HP + +15 maxHp)
 if (c.t === "ш") return 35; // Філософський камінь (+35 HP + 15 щита + трансмутація дебафів)
 if (c.t === "щ") return 38; // Джерело Вічної Молодості (+38 HP + +25% майбутньому хілу)
 return 0;
}

// Перемішування унікальних спецкарт без повторів
// БЮДЖЕТ СИЛИ: зелена 1 · синя 2 · фіолетова 3 · червона 4 · легендарна 5 балів (r + 1)
const BUDGET_MIN = 19, BUDGET_MAX = 21; // сума 9 карт (6 шкоди + 3 здоров'я); спецкарта в бюджет не входить
// Існуючі карти зі статусними ефектами (отруєння, кровотеча, підпал, заморозка/слабкість, оглушення/контроль, реген/очищення)
// У Главі III «Болото Гідри» їхні ваги випадіння суттєво підвищуються при автоматичній роздачі
const SWAMP_STATUS_DMG_IDS = new Set(["p", "P", "Ц", "Ю", "Ш", "y", "Q", "l", "A", "ι", "Й", "a", "q", "G", "E", "λ", "μ", "Л"]);
const SWAMP_STATUS_HEAL_IDS = new Set(["g", "з", "T", "8", "χ", "ψ", "t", "B", "Δ", "Φ"]);
const SWAMP_STATUS_SPEC_IDS = new Set(["z", "i", "f", "Θ", "e", "Λ", "s", "m"]);

function buildNine(statusBoost = false) {
 const dmg = Array.from({ length: 6 }, () => ({ t: Math.random() < (statusBoost ? 0.38 : 0.78) ? "d" : "p", fixed: false }));
 const hl = Array.from({ length: 3 }, () => ({ t: Math.random() < (statusBoost ? 0.40 : 0.75) ? "h" : "g", fixed: false }));
 const fix = (arr, t, r) => { const c = arr.filter(x => !x.fixed); if (!c.length) return; const s = c[rnd(c.length)]; s.t = t; s.r = r; s.fixed = true; };
 // ЛЕГЕНДАРКА ПОЗА БЮДЖЕТОМ: з ймовірністю 15% одна зі слотів стає легендарною і не рахується в бюджет
 if (Math.random() < 0.15) {
 const slots = [...dmg, ...hl];
 const s = slots[rnd(slots.length)];
 const pool = dmg.includes(s)
  ? (statusBoost ? ["Χ", "Є", "Χ", "Є", "ξ", "ω", "v"] : ["k", "b", "o", "v", "9", "ξ", "ω", "Є", "Ґ", "Χ"])
  : (statusBoost ? ["n", "ш", "n", "ш", "Ω", "r"] : ["r", "n", "Ω", "ч", "ш", "щ"]);
 s.t = pool[rnd(pool.length)]; s.r = 4; s.fixed = true; s.leg = true;
 }
 const dmgCands = [
  ["I", 0, 0.12], ["J", 0, 0.12], ["M", 0, 0.12], ["O", 0, 0.12], ["S", 0, 0.22], ["P", 0, 0.22],
  ["Б", 0, 0.20], ["Д", 0, 0.20], ["Г", 0, 0.20], ["П", 0, 0.22], ["Ц", 0, 0.22], ["Ж", 0, 0.22], ["Ш", 0, 0.22], ["Ю", 0, 0.22],
  ["α", 0, 0.14], ["β", 0, 0.14], ["γ", 0, 0.14], ["δ", 0, 0.14], ["ε", 0, 0.14],
  ["Q", 1, 0.14], ["R", 1, 0.14], ["U", 1, 0.14], ["V", 1, 0.14], ["X", 1, 0.14],
  ["y", 1, 0.22], ["D", 1, 0.22], ["ζ", 1, 0.24], ["η", 1, 0.24], ["Ф", 1, 0.24],
  ["Y", 2, 0.14], ["Z", 2, 0.14], ["7", 2, 0.18], ["j", 2, 0.22], ["l", 2, 0.20],
  ["A", 2, 0.20], ["C", 2, 0.20], ["W", 2, 0.22], ["θ", 2, 0.24], ["ι", 2, 0.24],
  ["Й", 2, 0.24], ["И", 2, 0.24], ["Ч", 2, 0.24],
  ["a", 3, 0.18], ["q", 3, 0.18], ["G", 3, 0.18], ["L", 3, 0.18], ["E", 3, 0.18], ["0", 3, 0.18],
  ["κ", 3, 0.20], ["λ", 3, 0.20], ["μ", 3, 0.20], ["ν", 3, 0.20],
  ["Щ", 3, 0.22], ["Я", 3, 0.22], ["Ї", 3, 0.22], ["Л", 3, 0.22]
 ];
 for (let i = dmgCands.length - 1; i > 0; i--) { const j = rnd(i + 1); const tmp = dmgCands[i]; dmgCands[i] = dmgCands[j]; dmgCands[j] = tmp; }
 dmgCands.forEach(([t, r, prob]) => {
  const effProb = statusBoost
   ? (SWAMP_STATUS_DMG_IDS.has(t) ? Math.min(0.72, prob * 2.5) : prob * 0.35)
   : prob;
  if (Math.random() < effProb) fix(dmg, t, r);
 });
 const healCands = [
  ["1", 0, 0.10], ["2", 0, 0.10], ["π", 0, 0.11], ["ρ", 0, 0.11], ["σ", 0, 0.11],
  ["б", 0, 0.15], ["г", 0, 0.15], ["д", 0, 0.15], ["ж", 0, 0.15], ["з", 0, 0.15],
  ["3", 1, 0.09], ["4", 1, 0.09], ["5", 1, 0.09], ["6", 1, 0.10],
  ["H", 1, 0.13], ["F", 1, 0.14], ["T", 1, 0.14], ["τ", 1, 0.14], ["υ", 1, 0.14],
  ["и", 1, 0.17], ["й", 1, 0.17],
  ["8", 2, 0.12], ["φ", 2, 0.14], ["χ", 2, 0.14], ["ψ", 2, 0.14], ["Γ", 2, 0.14],
  ["л", 2, 0.18], ["м", 2, 0.18],
  ["t", 3, 0.12], ["B", 3, 0.12], ["K", 3, 0.12], ["Δ", 3, 0.14], ["Φ", 3, 0.14],
  ["п", 3, 0.17], ["ф", 3, 0.17], ["ц", 3, 0.17]
 ];
 for (let i = healCands.length - 1; i > 0; i--) { const j = rnd(i + 1); const tmp = healCands[i]; healCands[i] = healCands[j]; healCands[j] = tmp; }
 healCands.forEach(([t, r, prob]) => {
  const effProb = statusBoost
   ? (SWAMP_STATUS_HEAL_IDS.has(t) ? Math.min(0.68, prob * 2.3) : prob * 0.40)
   : prob;
  if (Math.random() < effProb) fix(hl, t, r);
 });
 const all = [...dmg, ...hl], free = all.filter(x => !x.fixed);
 const fixedPts = all.filter(x => x.fixed && !x.leg).reduce((a, x) => a + x.r + 1, 0);
 const target = BUDGET_MIN + rnd(BUDGET_MAX - BUDGET_MIN + 1), need = target - fixedPts;
 if (need < free.length || need > 5 * free.length) return null;
 const pts = free.map(() => 1);
 for (let extra = need - free.length; extra > 0; extra--) {
 const cand = pts.map((p, i) => i).filter(i => pts[i] < 5);
 const wts = cand.map(i => 6 - pts[i]);
 let x = Math.random() * wts.reduce((a, b) => a + b, 0), pick = cand[cand.length - 1];
 for (let k = 0; k < cand.length; k++) { x -= wts[k]; if (x < 0) { pick = cand[k]; break; } }
 pts[pick]++;
 }
 free.forEach((x, i) => { x.r = pts[i] - 1; });
 const keys = new Set(all.map(x => x.t + x.r));
 if (keys.size !== all.length) return null;
 if (!all.some(x => x.r <= 1)) return null;
 if (all.filter(x => x.r === 4).length > 3) return null;
 return all.map(x => ({ t: x.t, r: x.r }));
}
function dealPool(playerIdx, arenaOverride = null) {
 const ar = arenaOverride || CUR_ARENA;
 const isStatusBoost = !!(ar && ar.statusEffectWeightBoost) || !!(CAMPAIGN && CAMPAIGN.chapter === 3);
 let h = null;
 for (let k = 0; k < 400 && !h; k++) h = buildNine(isStatusBoost);
 if (!h) h = [["d", 0], ["d", 1], ["d", 2], ["p", 0], ["p", 2], ["p", 3], ["h", 0], ["h", 1], ["g", 2]].map(([t, r]) => ({ t, r })); // запасна рука (сума 20)

 // Арена «Пантеон Титанів»: +1 позабюджетна Легендарна атака та +1 позабюджетний Легендарний хіл (12 карт)
 if (ar && ar.id === "pantheon") {
  const legAtkPool = ["d", "p", "k", "b", "o", "v", "9", "ξ", "ω", "Є", "Ґ", "Χ"];
  const legHealPool = ["h", "g", "r", "n", "Ω", "ч", "ш", "щ"];
  const availAtk = legAtkPool.filter(t => !h.some(x => x.t === t && x.r === 4));
  const availHeal = legHealPool.filter(t => !h.some(x => x.t === t && x.r === 4));
  const pickAtk = (availAtk.length ? availAtk : legAtkPool)[rnd((availAtk.length ? availAtk : legAtkPool).length)];
  const pickHeal = (availHeal.length ? availHeal : legHealPool)[rnd((availHeal.length ? availHeal : legHealPool).length)];
  h.push({ t: pickAtk, r: 4, leg: true });
  h.push({ t: pickHeal, r: 4, leg: true });
 }

 // Видаємо строго унікальну спецкарту кожному гравцеві (у Главі III підвищено шанс статусних спецкарт)
 if (!availableSpecs || !availableSpecs.length) {
 availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
 }
 let specType;
 if (isStatusBoost && availableSpecs.length > 1) {
  const weights = availableSpecs.map(t => SWAMP_STATUS_SPEC_IDS.has(t) ? 3.5 : 1);
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  let pickIdx = availableSpecs.length - 1;
  for (let wi = 0; wi < weights.length; wi++) {
   roll -= weights[wi];
   if (roll <= 0) { pickIdx = wi; break; }
  }
  specType = availableSpecs.splice(pickIdx, 1)[0];
 } else {
  specType = availableSpecs.pop() || SPEC_POOL[rnd(SPEC_POOL.length)];
 }
 const specR = (specType === "e" || specType === "c" || specType === "N" || specType === "Ψ" || specType === "Π") ? 4 : (specType === "Σ" || specType === "Θ" || specType === "Λ" || specType === "Ξ") ? 3 : rr(2);
 h.push({ t: specType, r: specR });

 const ord = { d: 0, p: 0, I: 0, J: 0, M: 0, O: 0, Q: 0, R: 0, U: 0, V: 0, X: 0, Y: 0, Z: 0, 7: 0, 9: 0, 0: 0, α: 0, β: 0, γ: 0, δ: 0, ε: 0, ζ: 0, η: 0, θ: 0, ι: 0, κ: 0, λ: 0, μ: 0, ν: 0, ξ: 0, ω: 0, Б: 0, Д: 0, Г: 0, П: 0, Ц: 0, Ж: 0, Ш: 0, Ю: 0, Ф: 0, Й: 0, И: 0, Ч: 0, Щ: 0, Я: 0, Ї: 0, Л: 0, Є: 0, Ґ: 0, Χ: 0, k: 0, b: 0, o: 0, a: 0, v: 0, q: 0, y: 0, j: 0, l: 0, D: 0, A: 0, C: 0, S: 0, P: 0, W: 0, G: 0, L: 0, E: 0, h: 1, g: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, r: 1, t: 1, n: 1, H: 1, F: 1, T: 1, B: 1, K: 1, π: 1, ρ: 1, σ: 1, τ: 1, υ: 1, φ: 1, χ: 1, ψ: 1, Γ: 1, Δ: 1, Φ: 1, Ω: 1, б: 1, г: 1, д: 1, ж: 1, з: 1, и: 1, й: 1, л: 1, м: 1, п: 1, ф: 1, ц: 1, ч: 1, ш: 1, щ: 1 };
 return h.sort((a, b) => (ord[a.t] !== undefined ? ord[a.t] : 2) - (ord[b.t] !== undefined ? ord[b.t] : 2) || a.r - b.r);
}

function cardLabel(c, ownerHp = 100) {
 const v = val(c, ownerHp);
 if (isColosseumHex(c, ownerHp)) {
 return "−" + dmgAmt(colosseumHexDmg(c, ownerHp), c) + UI_IC.blood;
 }
 const db = durBonus();
 if (c.t === "o") return "−" + dmgAmt(v, c);
 if (c.t === "a") return "−" + dmgAmt(v, c) + "+" + UI_IC.fire + "15";
 if (c.t === "t") return "+" + healAmt(30, c) + UI_IC.rose;
 if (c.t === "e") return UI_IC.spade + UI_IC.heart + UI_IC.diamond + UI_IC.club;
 if (c.t === "n") return "+" + healAmt(40, c) + UI_IC.sun;
 if (c.t === "q") return "−" + dmgAmt(v, c) + UI_IC.stone;
 if (c.t === "y") return "−" + dmgAmt(v, c) + UI_IC.snow + UI_IC.swords;
 if (c.t === "j") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 7, c) + UI_IC.shield;
 if (c.t === "l") return "−" + dmgAmt(v, c) + UI_IC.chain;
 if (c.t === "c") return "×1.25";
 if (c.t === "H") return "+" + healAmt(v, c) + "/+" + healAmt(26, c) + UI_IC.wave;
 if (c.t === "D") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 6, c) + UI_IC.stone;
 if (c.t === "A") return "−" + dmgAmt(v, c) + UI_IC.hourglass;
 if (c.t === "C") return c.rolled ? ("−" + dmgAmt(c.rolled, c)) : "?–?";
 if (c.t === "S") return c.sisUp ? ("−" + dmgAmt(v, c) + UI_IC.sparkle) : ("−" + dmgAmt(v, c) + "/−" + dmgAmt(13, c));
 if ("IJMORUVXБДГ".includes(c.t)) return "−" + dmgAmt(v, c);
 if (c.t === "П") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 3, c);
 if (c.t === "Ц") return "−" + dmgAmt(v, c) + "+" + UI_IC.blood + "4×" + (2 + db);
 if (c.t === "Ж") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 3, c);
 if (c.t === "Ш") return "−" + dmgAmt(v, c) + UI_IC.wave;
 if (c.t === "Ю") return "−" + dmgAmt(v, c) + UI_IC.wind;
 if (c.t === "Ф") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 7, c);
 if (c.t === "Й") return "−" + dmgAmt(v, c) + UI_IC.blood;
 if (c.t === "И") return `<span class="v-rng">−${dmgAmt(v, c)}..${dmgAmt(v + 12, c)}</span>`;
 if (c.t === "Ч") return c.rolled ? ("−" + dmgAmt(c.rolled, c)) : `<span class="v-rng">−${dmgAmt(10 + (c.b || 0), c)}–${dmgAmt(28 + (c.b || 0), c)}</span>`;
 if (c.t === "Щ") return `<span class="v-rng">−${dmgAmt(v, c)}/−${dmgAmt(v + 10, c)}</span>`;
 if (c.t === "Я") return `<span class="v-rng">−${dmgAmt(v, c)}/−${dmgAmt(v + 15, c)}</span>`;
 if (c.t === "Ї") return "−" + dmgAmt(v, c) + UI_IC.eye;
 if (c.t === "Л") return "−" + dmgAmt(v, c) + UI_IC.maze;
 if (c.t === "Є") return c.rolled ? ("−" + dmgAmt(c.rolled, c)) : `<span class="v-rng">−${dmgAmt(25 + (c.b || 0), c)}–${dmgAmt(45 + (c.b || 0), c)}</span>`;
 if (c.t === "Ґ") return "−" + dmgAmt(v, c) + (c.heliosStacks ? UI_IC.sun : "");
 if (c.t === "Q") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 6, c);
 if (c.t === "Y") return "−" + dmgAmt(v / 2, c) + "×2";
 if (c.t === "Z") return "−" + dmgAmt(v, c) + UI_IC.swords;
 if ("12345".includes(c.t)) return "+" + healAmt(v, c);
 if (c.t === "6") return "+" + healAmt(v, c) + "/+" + healAmt(v + 7, c) + UI_IC.plus;
 if (c.t === "P") return "−" + dmgAmt(v, c) + "+" + UI_IC.skull + "4×" + (2 + db);
 if (c.t === "F") return "+" + healAmt(v, c) + "/+" + healAmt(21, c);
 if (c.t === "T") return "+" + healAmt(v, c) + UI_IC.shield + "25%";
 if (c.t === "W") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 7, c);
 if (c.t === "G") return "−" + dmgAmt(v, c) + "+" + UI_IC.fire + "15";
 if (c.t === "L") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 8, c);
 if (c.t === "E") return "−" + dmgAmt(v, c) + UI_IC.brokenHeart;
 if (c.t === "B") return "+" + healAmt(v, c) + "+" + UI_IC.sparkle + healAmt(10, c) + "×" + (2 + db);
 if (c.t === "K") return "+" + healAmt(v, c) + "+8" + UI_IC.swords;
 if (c.t === "7") return "−" + dmgAmt(v, c) + "..−" + dmgAmt(v + 14, c);
 if (c.t === "8") return `+${healAmt(v, c)}+${healAmt(8, c)}×${2 + db} <span class="v-dmg">−5</span>`;
 if (c.t === "9") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(10, c);
 if (c.t === "0") return `<span class="v-dmg">−${dmgAmt(v, c)}</span><span class="v-heal">+${healAmt(15, c)}</span>`;
 if ("αβγδε".includes(c.t)) return "−" + dmgAmt(v, c);
 if (c.t === "ζ") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 4, c) + UI_IC.snow;
 if (c.t === "η") return "−" + dmgAmt(v, c) + UI_IC.sun;
 if (c.t === "θ") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 8, c) + UI_IC.sparkle;
 if (c.t === "ι") return "−" + dmgAmt(v, c) + UI_IC.vortex;
 if (c.t === "κ") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 10, c) + UI_IC.blood;
 if (c.t === "λ") return "−" + dmgAmt(v, c) + "/+12" + UI_IC.fire;
 if (c.t === "μ") return "−" + dmgAmt(v, c) + "+" + UI_IC.skull + "15×" + (2 + db);
 if (c.t === "ν") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 8, c) + UI_IC.fire;
 if (c.t === "ξ") return "−" + dmgAmt(v, c) + "/−" + dmgAmt(v + 15, c) + UI_IC.bolt;
 if (c.t === "ω") return "−" + dmgAmt(v, c) + UI_IC.skull;
 if ("πρσ".includes(c.t)) return "+" + healAmt(v, c);
 if (c.t === "τ") return "+" + healAmt(v, c) + "/+" + healAmt(v + 6, c) + UI_IC.wave;
 if (c.t === "υ") return "+" + healAmt(v, c) + "/+" + healAmt(v + 7, c) + UI_IC.wind;
 if (c.t === "φ") return "+" + healAmt(v, c) + "+25%" + UI_IC.mirror;
 if (c.t === "χ") return "+" + healAmt(v, c) + "+" + healAmt(6, c) + "×" + (2 + db);
 if (c.t === "ψ") return "+" + healAmt(v, c) + UI_IC.sparkle;
 if (c.t === "Γ") return "+" + healAmt(v, c) + "/+" + healAmt(v + 8, c) + UI_IC.lyre;
 if (c.t === "Δ") return `<span class="v-heal">+${healAmt(v, c)}</span><span class="v-dmg">−8</span>`;
 if (c.t === "Φ") return "+" + healAmt(v, c) + "/+" + healAmt(v + 10, c) + UI_IC.fireShield;
 if (c.t === "Ω") return "+" + healAmt(v, c) + "+" + healAmt(12, c) + "×" + (3 + db);
 if (c.t === "б") return "+" + healAmt(v, c) + "/+" + healAmt(v + 4, c);
 if (c.t === "г") return "+" + healAmt(v, c) + UI_IC.shield + "4";
 if (c.t === "д") return "+" + healAmt(v, c) + " (+5)";
 if (c.t === "ж") return "+" + healAmt(v, c) + "+";
 if (c.t === "з") return "+" + healAmt(v, c) + UI_IC.hourglass + "−1";
 if (c.t === "и") return "+" + healAmt(v, c) + UI_IC.shield + "7/14";
 if (c.t === "й") return "+" + healAmt(v, c) + " (+11)";
 if (c.t === "л") return "+" + healAmt(v, c) + "/+" + healAmt(v + 10, c);
 if (c.t === "м") return "+" + healAmt(v, c) + UI_IC.upArrow;
 if (c.t === "п") return "+" + healAmt(v, c) + UI_IC.shield + "−5";
 if (c.t === "ф") return "+" + healAmt(v, c) + " ×1.5";
 if (c.t === "ц") return "+" + healAmt(v, c) + UI_IC.bolt + "+10";
 if (c.t === "ч") return "+" + healAmt(v, c) + UI_IC.heart + "+15";
 if (c.t === "ш") return "+" + healAmt(v, c) + UI_IC.alch;
 if (c.t === "щ") return "+" + healAmt(v, c) + " +25%";
 if (c.t === "N") return UI_IC.scale + " HP";
 if (c.t === "Σ") return `<span class="v-rng">${UI_IC.mirror}75%/100%</span>`;
 if (c.t === "Θ") return "−" + dmgAmt(v, c) + UI_IC.hourglass;
 if (c.t === "Λ") return "−65%" + UI_IC.thread;
 if (c.t === "Ψ") return "−" + dmgAmt(v, c) + UI_IC.scepter;
 if (c.t === "Π") return "+15" + UI_IC.wheel;
 if (c.t === "Ξ") return `<span class="v-rng">65%${UI_IC.bolt}/20</span>`;
 if (c.t === "Υ") return `<span class="v-rng">⇄/−${dmgAmt(30, c)}</span>`;
 if (c.t === "Χ") return "−" + dmgAmt(Math.round(v / 3), c) + "×3";
 if (c.t === "d") return "−" + dmgAmt(v, c);
 if (c.t === "f") return "−" + dmgAmt(v, c) + UI_IC.fire;
 if (c.t === "h") return "+" + healAmt(v, c);
 if (c.t === "p") return "−15×" + (DUR[c.r] + db);
 if (c.t === "g") return "+" + healAmt(20, c) + "×" + (DUR[c.r] + db);
 if (c.t === "v") return `<span class="v-dmg">−${dmgAmt(v, c)}</span><span class="v-heal">+${healAmt(v, c)}</span>`;
 if (c.t === "s") return "БЛОК " + dmgAmt(v, c);
 if (c.t === "m") return "100%";
 if (c.t === "z") return "ШОК " + dmgAmt(v, c);
 if (c.t === "x") return `<span class="v-rng">${dmgAmt(v, c)}/${dmgAmt(65 + (c.b || 0), c)}</span>`;
 if (c.t === "u") return "−" + dmgAmt(v, c);
 if (c.t === "w") return "ОБМІН";
 if (c.t === "k" || c.t === "b") return "−" + dmgAmt(v, c);
 if (c.t === "r") return "+" + healAmt(30, c) + "+" + healAmt(10, c);
 if (c.t === "i") return UI_IC.snow + "60%⇄";
 return v;
}

let _octFrameUid = 0;

const FX_MINI_SVG = {
 drop: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3C8.5 8.2 6 11.4 6 15a6 6 0 0 0 12 0c0-3.6-2.5-6.8-6-12z" fill="#34d399" stroke="#a7f3d0" stroke-width="1.3"/><path d="M9.5 14.5c0 1.6 1 2.8 2.4 3.2" fill="none" stroke="#ecfdf5" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 leaf: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M19 5C10 5 5 10 5 19c9 0 14-5 14-14z" fill="#34d399" stroke="#a7f3d0" stroke-width="1.3"/><path d="M6 18L16 8" stroke="#064e3b" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

const SPEC_BADGE_HTML = `<span class="spec-badge" title="Унікальна спецкарта"><svg viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,1.2 18.8,10 10,18.8 1.2,10" fill="rgba(28,16,2,0.55)" stroke="currentColor" stroke-width="1.5"/><path d="M10 4.2l1.35 3.85 3.85 1.35-3.85 1.35L10 14.6l-1.35-3.85-3.85-1.35 3.85-1.35z" fill="currentColor"/></svg><span>СПЕЦ</span></span>`;
const FIRST_PRIO_BADGE_HTML = `<span class="fp-badge" title="Перший номер: спрацьовує реактивно під час атаки ворога, навіть у захисті"><svg viewBox="0 0 20 20" aria-hidden="true"><polygon points="11.4,1.6 5.2,10.6 9.6,10.6 8.4,18.4 14.8,9.2 10.4,9.2" fill="currentColor"/></svg><span>№1</span></span>`;

function specOctFrameSvg() {
  const build = () => `<svg class="spec-oct-frame" viewBox="0 0 100 144" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <linearGradient id="octRimShared" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#fef08a"/>
    <stop offset="35%" stop-color="#f59e0b"/>
    <stop offset="70%" stop-color="#a855f7"/>
    <stop offset="100%" stop-color="#fbbf24"/>
   </linearGradient>
   <linearGradient id="octMetalShared" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#4c3368" stop-opacity="0.85"/>
    <stop offset="50%" stop-color="#1e152c" stop-opacity="0.9"/>
    <stop offset="100%" stop-color="#6b4512" stop-opacity="0.85"/>
   </linearGradient>
  </defs>
  <polygon points="14,1.2 86,1.2 98.8,14 98.8,130 86,142.8 14,142.8 1.2,130 1.2,14" fill="none" stroke="url(#octRimShared)" stroke-width="2.6" stroke-linejoin="miter"/>
  <polygon points="16.5,4.5 83.5,4.5 95.5,16.5 95.5,127.5 83.5,139.5 16.5,139.5 4.5,127.5 4.5,16.5" fill="none" stroke="url(#octMetalShared)" stroke-width="2.2"/>
  <polygon points="18,6.5 82,6.5 93.5,18 93.5,126 82,137.5 18,137.5 6.5,126 6.5,18" fill="none" stroke="rgba(253,224,71,0.42)" stroke-width="0.9"/>
  <circle cx="15.5" cy="5" r="1.4" fill="#fde68a"/>
  <circle cx="84.5" cy="5" r="1.4" fill="#fde68a"/>
  <circle cx="84.5" cy="139" r="1.4" fill="#fde68a"/>
  <circle cx="15.5" cy="139" r="1.4" fill="#fde68a"/>
 </svg>`;
  return window.SVG_CACHE ? window.SVG_CACHE.getSpecOctFrame(build) : build();
}

function cardEffectMeta(c, hexed = false) {
 if (hexed) return { kind: "dmg", ic: UI_IC.blood, tip: "Кров Колізею" };
 const t = c.t;
 if (isSp(t)) {
  const spMap = {
   s: { ic: UI_IC.shield, tip: "Блок і контрудар" },
   f: { ic: UI_IC.fire, tip: "−34 + Горіння 7×2 + баф +25%" },
   m: { ic: UI_IC.mirror, tip: "Відбиття 100%" },
   z: { ic: UI_IC.bolt, tip: "Шок / оглушення" },
   x: { ic: UI_IC.skull, tip: "Страта 65 при ≤30 HP (+15 за вбивство)" },
   u: { ic: UI_IC.blood, tip: "Лють" },
   w: { ic: UI_IC.sparkle, tip: "Обмін руками" },
   i: { ic: UI_IC.snow, tip: "Панцир −60% + відбиття 60% + блок спецкарт" },
   e: { ic: UI_IC.spade, tip: "Рулетка мастей" },
   c: { ic: UI_IC.mirror, tip: "Копія ×1.25" },
   N: { ic: UI_IC.scale, tip: "Рівновага HP" },
   Σ: { ic: UI_IC.mirror, tip: "75% атаки / 100% хілу ворога або +22 HP +12 броні" },
   Θ: { ic: UI_IC.hourglass, tip: "Блок найсильнішої атаки (−25%) + дебафи +1 раунд" },
   Λ: { ic: UI_IC.thread, tip: "−65% шкоди + очищення (+18 HP) + заміна карти" },
   Ψ: { ic: UI_IC.scepter, tip: "Жертва 15 HP → −38" },
   Π: { ic: UI_IC.wheel, tip: "Нова рука +15" },
   Ξ: { ic: UI_IC.wing, tip: "65% ухилення + контратака 20 / +15 HP" },
   Υ: { ic: UI_IC.lyre, tip: "Крадіжка хілу/захисту або −30 шкоди" }
  };
  const m = spMap[t] || { ic: UI_IC.sparkle, tip: "Спецефект" };
  return { kind: "spec", ic: m.ic, tip: m.tip };
 }
 const isDmg = "dpkboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(t);
 if (isDmg) {
  if (t === "Χ") return { kind: "dmg", ic: UI_IC.fangs, tip: "3 укуси: знімає щити → кровотеча −6×2 → чистий удар" };
  if ("aGЖЯ".includes(t)) return { kind: "dmg", ic: UI_IC.fire, tip: t === "Ж" ? "+3 по активному щиту" : t === "Я" ? "+5 за зіграну карту ворога (до +15)" : "Горіння" };
  if (t === "Ф") return { kind: "dmg", ic: UI_IC.fire, tip: "18 шкоди при <40 HP" };
  if (t === "Й") return { kind: "dmg", ic: UI_IC.blood, tip: "Детонація ×2 отрути/кровотечі" };
  if (t === "И") return { kind: "dmg", ic: UI_IC.scale, tip: "Відплата (до +12 за минулий раунд)" };
  if (t === "Ч") return { kind: "dmg", ic: UI_IC.dice, tip: "10–28 шкоди (дубль: 28 + 6 HP)" };
  if (t === "Щ") return { kind: "dmg", ic: UI_IC.crown, tip: "35 якщо у ворога більше хілів" };
  if (t === "Ї") return { kind: "dmg", ic: UI_IC.eye, tip: "Розвідка 2 карт у руці ворога" };
  if (t === "Л") return { kind: "dmg", ic: UI_IC.maze, tip: "Лабіринт: сліпий випадковий хід" };
  if (t === "Є") return { kind: "dmg", ic: UI_IC.sparkle, tip: "Хаос: 25–45 + 3 випадкові ефекти" };
  if (t === "Ґ") return { kind: "dmg", ic: UI_IC.sun, tip: "+5 щораунду в руці (до 55)" };
  if ("pPQ".includes(t)) return { kind: "dmg", ic: UI_IC.skull, tip: t === "Q" ? "Крит по дебафу" : "Отрута" };
  if ("qSD".includes(t)) return { kind: "dmg", ic: UI_IC.stone, tip: t === "q" ? "Скам'яніння" : t === "S" ? "Повертається (13)" : "Удар каменем" };
  if (t === "П") return { kind: "dmg", ic: UI_IC.bolt, tip: "12 якщо ходиш першим" };
  if (t === "Ц") return { kind: "dmg", ic: UI_IC.blood, tip: "Кровотеча −4×2" };
  if (t === "Ш") return { kind: "dmg", ic: UI_IC.wave, tip: "Знімає 1 баф ворога" };
  if (t === "Ю") return { kind: "dmg", ic: UI_IC.wind, tip: "−30% лікування ворога" };
  if (t === "y") return { kind: "dmg", ic: UI_IC.snow, tip: "Ослаблення −5" };
  if (t === "l") return { kind: "dmg", ic: UI_IC.chain, tip: "Блок зцілення" };
  if (t === "A") return { kind: "dmg", ic: UI_IC.hourglass, tip: "Уповільнення" };
  if (t === "E") return { kind: "dmg", ic: UI_IC.brokenHeart, tip: "Зворотний хіл" };
  if ("v0W".includes(t)) return { kind: "dmg", ic: UI_IC.blood, tip: t === "W" ? "Кровотеча / помста" : "Вампіризм" };
  if (t === "j") return { kind: "dmg", ic: UI_IC.shield, tip: "Засідка в захисті" };
  if ("ob".includes(t)) return { kind: "dmg", ic: UI_IC.bolt, tip: t === "o" ? "Розсіювання" : "Ударна хвиля" };
  if (t === "7") return { kind: "dmg", ic: UI_IC.wave, tip: "Пожирання HP" };
  if (t === "C") return { kind: "dmg", ic: UI_IC.sparkle, tip: "Хаос 5–35" };
  if (t === "ζ") return { kind: "dmg", ic: UI_IC.snow, tip: "+4 без статусів" };
  if (t === "η") return { kind: "dmg", ic: UI_IC.sun, tip: "Ігнорує ослаблення" };
  if (t === "θ") return { kind: "dmg", ic: UI_IC.sparkle, tip: "−30 при ≤40 HP" };
  if (t === "ι") return { kind: "dmg", ic: UI_IC.vortex, tip: "Дезорієнтація −50% хілу" };
  if (t === "κ") return { kind: "dmg", ic: UI_IC.blood, tip: "+10 при ≤50 HP" };
  if (t === "λ") return { kind: "dmg", ic: UI_IC.fire, tip: "Розбиття +12 чистої" };
  if (t === "μ") return { kind: "dmg", ic: UI_IC.skull, tip: "Отрута −15×2 / віддача −8" };
  if (t === "ν") return { kind: "dmg", ic: UI_IC.fire, tip: "+8 за хіл ворога" };
  if (t === "ξ") return { kind: "dmg", ic: UI_IC.bolt, tip: "Зняття бафів +15" };
  if (t === "ω") return { kind: "dmg", ic: UI_IC.skull, tip: "Страта ≤35 / крадіжка" };
  return { kind: "dmg", ic: UI_IC.swords, tip: "Прямий удар" };
 }
 // Карти хілу / лікування (завжди смарагдова рамка)
 if ("gB8".includes(t)) return { kind: "heal", ic: FX_MINI_SVG.leaf, tip: "Регенерація" };
 if (t === "r") return { kind: "heal", ic: UI_IC.heart, tip: "Вічний реген" };
 if (t === "T") return { kind: "heal", ic: UI_IC.shield, tip: "Панцир −25%" };
 if (t === "t") return { kind: "heal", ic: UI_IC.rose, tip: "Шипи 35%" };
 if (t === "n") return { kind: "heal", ic: UI_IC.sun, tip: "Очищення + хіл" };
 if (t === "H") return { kind: "heal", ic: UI_IC.wave, tip: "Приплив" };
 if (t === "K") return { kind: "heal", ic: UI_IC.swords, tip: "Хіл + баф +8" };
 if ("πρσ".includes(t)) return { kind: "heal", ic: UI_IC.plus, tip: "Прямий хіл" };
 if (t === "τ") return { kind: "heal", ic: UI_IC.wave, tip: "+6 якщо перший хіл" };
 if (t === "υ") return { kind: "heal", ic: UI_IC.wind, tip: "+7 якщо HP нижче ворога" };
 if (t === "φ") return { kind: "heal", ic: UI_IC.mirror, tip: "+25% від останнього хілу ворога" };
 if (t === "χ") return { kind: "heal", ic: FX_MINI_SVG.leaf, tip: "Реген +6×2 (без Горіння)" };
 if (t === "ψ") return { kind: "heal", ic: UI_IC.sparkle, tip: "Зняття 1 дебафа при ≤45 HP" };
 if (t === "Γ") return { kind: "heal", ic: UI_IC.lyre, tip: "+8 після атаки цього кола" };
 if (t === "Δ") return { kind: "heal", ic: UI_IC.chalice, tip: "−8 HP ворогу в кінці кола" };
 if (t === "Φ") return { kind: "heal", ic: UI_IC.fireShield, tip: "Імунітет до Горіння / +10" };
 if (t === "Ω") return { kind: "heal", ic: UI_IC.tree, tip: "Реген +12×3 + Коріння Життя" };
 if (t === "б") return { kind: "heal", ic: UI_IC.leaf, tip: "+14 HP після шкоди минулого кола" };
 if (t === "г") return { kind: "heal", ic: UI_IC.shield, tip: "+9 HP + 4 тимчасового щита на 1 хід" };
 if (t === "д") return { kind: "heal", ic: UI_IC.flask, tip: "+8 HP (+5 на початку наступного кола без регену)" };
 if (t === "ж") return { kind: "heal", ic: UI_IC.sparkle, tip: "+10 HP + +2 за кожен зіграний раніше хіл" };
 if (t === "з") return { kind: "heal", ic: UI_IC.hourglass, tip: "+11 HP · скорочує всі дебафи на −1 коло" };
 if (t === "и") return { kind: "heal", ic: UI_IC.shield, tip: "+14 HP + 7 щита (14 якщо вже є щит)" };
 if (t === "й") return { kind: "heal", ic: UI_IC.leaf, tip: "+12 HP (+11 наприкінці кола без шкоди)" };
 if (t === "л") return { kind: "heal", ic: UI_IC.wing, tip: "+29 HP та +5 до атаки при <35 HP" };
 if (t === "м") return { kind: "heal", ic: UI_IC.upArrow, tip: "+18 HP · +1 рідкість зеленій/синій карті" };
 if (t === "п") return { kind: "heal", ic: UI_IC.shield, tip: "+26 HP · Кам'яна шкіра −5 шкоди на 2 кола" };
 if (t === "ф") return { kind: "heal", ic: UI_IC.blood, tip: "+25 HP · наступний хіл спрацює ×1.5" };
 if (t === "ц") return { kind: "heal", ic: UI_IC.bolt, tip: "+27 HP · +10 назавжди найслабшій атаці" };
 if (t === "ч") return { kind: "heal", ic: UI_IC.heart, tip: "+42 HP · +15 до max HP назавжди" };
 if (t === "ш") return { kind: "heal", ic: UI_IC.alch, tip: "+35 HP + 15 щита · дебафи → реген 9×2" };
 if (t === "щ") return { kind: "heal", ic: UI_IC.fountain, tip: "+38 HP · +25% усім майбутнім хілам" };
 if ("h123456F".includes(t)) return { kind: "heal", ic: t === "F" ? FX_MINI_SVG.drop : UI_IC.plus, tip: "Миттєвий хіл" };
 return { kind: "heal", ic: FX_MINI_SVG.drop, tip: "Лікування" };
}

function buildCardInnerHtml(c, hp, hexed, sp) {
 const bdg = c.t === "p" ? `<i class="bdg">${SVG_IC.p}</i>` : c.t === "g" ? `<i class="bdg">${SVG_IC.g}</i>` : "";
 const fx = cardEffectMeta(c, hexed);
 const fxPill = `<span class="fx-pill fx-${fx.kind}" title="${fx.tip}">${fx.ic}</span>`;
 const fpBadge = (sp && typeof isFirstPrioritySpec === "function" && isFirstPrioritySpec(c.t)) ? FIRST_PRIO_BADGE_HTML : "";
 const specChrome = sp ? `${specOctFrameSvg()}${fpBadge}${SPEC_BADGE_HTML}` : "";
 const rTag = sp ? "" : `<span class="r-tag" style="--rc:${R[c.r].c}">${R[c.r].n}</span>`;
 return `${specChrome}${rTag}<span class="ic">${iconFor(c)}${bdg}</span><div class="v-wrap"><span class="v">${cardLabel(c, hp)}</span>${fxPill}</div><small>${cardName(c)}</small>`;
}

function cardEl(c, ownerIdx = 0) {
 const e = document.createElement("div");
 const sp = isSp(c.t);
 const hp = P[ownerIdx] ? P[ownerIdx].hp : 100;
 const hexed = isColosseumHex(c, hp);
 const isAstRes = !!(CUR_ARENA && CUR_ARENA.id === "astral" && c.r === ASTRAL_RARITY);
 e.className = "card r" + c.r + " t" + (hexed ? "d" : "kboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(c.t) ? "d" : "rtnHFBKT1234568πρστυφχψΓΔΦΩбгджзийлмпфцчшщ".includes(c.t) ? "h" : BASE[c.t] || c.t) + ("kbrovncN9ξωΩΨΠЄҐΧчшщ".includes(c.t) ? " leg leg-" + c.t : "") + (c.t === "0" ? " midas-card" : "") + (hexed ? " crimson-hex" : "") + (isAstRes ? " astral-res" : "") + (sp ? " spec" : "") + (c.t === "i" ? " ice" : "") + (c.b ? " gold" : "") + (c.rarityScale && c.rarityScale > 1 ? " fern-upgraded" : "") + (c.twNerf && c.twNerf < 1 ? " tw-nerfed" : "") + (c._heliosFlash ? " helios-charged" : "");
 if (c._heliosFlash) setTimeout(() => { delete c._heliosFlash; }, 950);
 e.style.setProperty("--c", sp ? "#f59e0b" : R[c.r].c);
 e.innerHTML = buildCardInnerHtml(c, hp, hexed, sp);
 if (P[ownerIdx] && P[ownerIdx].forgeBuff > 0 && (hexed || (DMG_CARDS_ALL.includes(c.t) && c.t !== "f"))) {
  e.classList.add("forge-buffed");
  e.insertAdjacentHTML("beforeend", `<span class="forge-tag">${UI_IC.fire}+25%</span>`);
 }
 if (P[ownerIdx] && P[ownerIdx].dragonBloodActive > 0 && !hexed && HEAL_CARDS.includes(c.t) && c.t !== "ф") {
  e.classList.add("dragon-buffed");
  e.insertAdjacentHTML("beforeend", `<span class="dragon-tag">${UI_IC.blood}×1.5</span>`);
 }
 if (c.twLock > 0) {
  e.classList.add("time-locked-card");
  e.insertAdjacentHTML("beforeend", `<div class="twov"><span class="twlock">${UI_IC.hourglass}</span><span class="twlbl">ЧАС</span></div>`);
 }
 if (c.pz > 0) {
 e.classList.add("stone");
 e.insertAdjacentHTML("beforeend", `<div class="stoneov"><span class="stlock">${UI_IC.stone}</span><span class="sttmr">${UI_IC.hourglass}${c.pz}</span></div>`);
 }
 return e;
}

function hidEl(c, styleOverride = null) {
 const e = document.createElement("div");
 const k = (CUR_ARENA && CUR_ARENA.blindCards)
 ? "q"
 : ((c._colHex || "dpkboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧяюєїґ".includes(c.t)) ? "d" : HEAL_CARDS.includes(c.t) ? "h" : "s");
 const backId = (styleOverride && typeof styleOverride === "string") ? styleOverride : getPlayerCardBackId();
 e.className = `card back cback-${backId}`;
 applyCardBackStyle(e, backId);
 e.innerHTML = backSvg(k, backId);
 return e;
}

const alive = () => P.map((p, i) => p.alive ? i : -1).filter(i => i >= 0);

function tgt(i) {
 let j = i;
 do { j = (j + 1) % n; } while (!P[j].alive);
 return j;
}

function resolveShieldMeta(bnObj) {
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.getBattleShieldMeta === "function") {
    return window.DCARD_MARKET.getBattleShieldMeta(bnObj);
  }
  const bId = (typeof bnObj === "string" ? bnObj : (bnObj && bnObj.id)) || "obsidian";
  return {
    id: bId,
    themeKey: "default",
    shape: "heater",
    fxClass: "",
    rarity: (bnObj && bnObj.rarity) || "common",
    colors: (bnObj && bnObj.shieldColors) || null
  };
}

function resolveShieldStyleAttr(bnObj, shMeta) {
  const sc = (shMeta && shMeta.colors) || (bnObj && bnObj.shieldColors) || null;
  if (!sc) return "";
  return `--sh-fill:${sc.fill};--sh-stroke:${sc.stroke};--sh-inner:${sc.inner};--sh-glow:${sc.glow};--sh-disc1:${sc.disc1};--sh-disc2:${sc.disc2}`;
}

function resolveShieldSvgHtml(bnObj, ctxUid) {
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.renderBattleShieldSvg === "function") {
    return window.DCARD_MARKET.renderBattleShieldSvg(bnObj, ctxUid);
  }
  const bId = (typeof bnObj === "string" ? bnObj : (bnObj && bnObj.id)) || "obsidian";
  return `<svg class="shield-frame-svg" viewBox="0 0 92 98" preserveAspectRatio="none" aria-hidden="true">${
    bId === "glacial_bastion" ? `
      <defs>
        <linearGradient id="shGlac_${ctxUid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.72"/>
          <stop offset="46%" stop-color="#38bdf8" stop-opacity="0.46"/>
          <stop offset="100%" stop-color="#0c4a6e" stop-opacity="0.86"/>
        </linearGradient>
      </defs>
      <path class="shield-bg-path" d="M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z" style="fill:url(#shGlac_${ctxUid})"/>
      <g class="shield-ice-facets" fill="none" stroke="#e0f2fe" stroke-opacity="0.5" stroke-width="0.95">
        <polygon points="46,6 84,18 68,54 46,88 24,54 8,18" fill="rgba(224,242,254,0.12)"/>
        <path d="M46 6V88M8 18L46 42L84 18M24 54L46 42L68 54"/>
      </g>
      <path class="shield-inner-path" d="M 12,5 H 80 A 7,7 0 0 1 87,12 V 70.5 L 46,91.5 L 5,70.5 V 12 A 7,7 0 0 1 12,5 Z"/>
    ` : bId === "aegis_permafrost" ? `
      <defs>
        <linearGradient id="shAegP_${ctxUid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.78"/>
          <stop offset="38%" stop-color="#38bdf8" stop-opacity="0.72"/>
          <stop offset="78%" stop-color="#0c4a6e" stop-opacity="0.94"/>
          <stop offset="100%" stop-color="#451a03" stop-opacity="0.96"/>
        </linearGradient>
      </defs>
      <path class="shield-bg-path" d="M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z" style="fill:url(#shAegP_${ctxUid})"/>
      <g class="shield-ice-facets" fill="none">
        <polygon points="46,7 82,20 70,56 46,89 22,56 10,20" fill="rgba(186,230,253,0.16)" stroke="#fde047" stroke-opacity="0.7" stroke-width="1"/>
        <path d="M46 7V89M10 20L46 44L82 20M22 56L46 44L70 56" stroke="#e0f2fe" stroke-opacity="0.58" stroke-width="0.9"/>
        <polygon points="46,16 54,28 46,38 38,28" fill="#fef08a" fill-opacity="0.32" stroke="#fffbeb" stroke-width="0.8"/>
      </g>
      <path class="shield-inner-path" d="M 12,5 H 80 A 7,7 0 0 1 87,12 V 70.5 L 46,91.5 L 5,70.5 V 12 A 7,7 0 0 1 12,5 Z"/>
    ` : `
      <path class="shield-bg-path" d="M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z"/>
      <path class="shield-inner-path" d="M 12,5 H 80 A 7,7 0 0 1 87,12 V 70.5 L 46,91.5 L 5,70.5 V 12 A 7,7 0 0 1 12,5 Z"/>
    `}</svg>`;
}

function resolveFrameHpTheme(frameId, ctxUid) {
  const fId = frameId || "none";
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.getFrameHpTheme === "function") {
    return window.DCARD_MARKET.getFrameHpTheme(fId, ctxUid);
  }
  return {
    frameId: fId,
    themeKey: "default",
    shapeClass: "hp-shape-pill",
    animClass: "",
    cssVars: {},
    styleAttr: "",
    decorSvg: ""
  };
}

function buildPlayerPlaqueHtml({ id = "", nick = "ТИ", crestIdx = 0, bannerIdx = 0, frameId = null, hpText = `100 ${UI_IC.heart} · 10 ${UI_IC.card}`, relicsHtml = "", iciclesHtml = "", isMenuPreview = false, readOnly = false }) {
  const bnObj = PL_BANNERS[bannerIdx] || PL_BANNERS[0];
  const bId = (bnObj && bnObj.id) || "obsidian";
  const shMeta = resolveShieldMeta(bnObj);
  const shStyleCss = resolveShieldStyleAttr(bnObj, shMeta);
  const shStyle = shStyleCss ? ` style="${shStyleCss}"` : "";
  const shShapeCls = shMeta && shMeta.shape ? ` sh-shape-${shMeta.shape}` : "";
  const shFxCls = shMeta && shMeta.fxClass ? ` ${shMeta.fxClass}` : "";
  const rawAvSvg = AV_SVG[crestIdx] || AV_SVG[0];
  const avSvg = window.uniquifySvgIds ? window.uniquifySvgIds(rawAvSvg) : rawAvSvg;
  const safeIcicles = (iciclesHtml && window.uniquifySvgIds) ? window.uniquifySvgIds(iciclesHtml) : iciclesHtml;
  const activeFrameId = frameId !== null ? frameId : (isMenuPreview ? (PROFILE.avatarFrame || "none") : "none");
  const rawFrameSvg = (window.DCARD_MARKET && activeFrameId && activeFrameId !== "none")
    ? window.DCARD_MARKET.getAvatarFrameById(activeFrameId).renderSvg()
    : "";
  const frameSvgHtml = (rawFrameSvg && window.uniquifySvgIds) ? window.uniquifySvgIds(rawFrameSvg) : rawFrameSvg;
  const uid = id || "prev";
  const seq = ++_plaqueMaskSeq;
  const ctxUid = id === "p0"
    ? `player_${seq}`
    : (id && /^p\d+$/.test(id) ? `enemy-${id.slice(1)}_${seq}` : `${isMenuPreview ? "preview" : "pl"}_${seq}`);
  // 10 сегментів по 10 HP на дузі 270° (r=36, довжина дуги 169.65px: 10 сегментів × (13.465px заповнення + 3.5px проміжок))
  const arcLen = 169.65;
  const segMaskId = `hp-seg-mask-${uid}-${seq}`;
  const shieldSvgHtml = resolveShieldSvgHtml(bnObj, ctxUid);
  const hpT = resolveFrameHpTheme(activeFrameId, ctxUid);
  const hpPillCls = `pl-hp-pill hp-bar--frame-${hpT.frameId || "none"}${hpT.shapeClass ? " " + hpT.shapeClass : ""}${hpT.animClass ? " " + hpT.animClass : ""}`;
  const hpPillStyle = hpT.styleAttr ? ` style="${hpT.styleAttr}"` : "";
  const hpDecorHtml = hpT.decorSvg ? `<span class="pl-hp-decor" aria-hidden="true">${hpT.decorSvg}</span>` : "";
  return `
    <div class="pl pl-medallion banner-${bId}${shStyleCss ? " has-custom-shield" : ""}${shShapeCls}${shFxCls}${isMenuPreview ? " pl-preview-card" : ""}" ${id ? `id="${id}"` : ""} data-banner-id="${bId}"${shStyle}>
      <!-- Античний геральдичний Щит-Штандарт (полотно скіна позаду медальйона, HP і нікнейму) -->
      <div class="pl-banner-shield" aria-hidden="true">
        ${shieldSvgHtml}
      </div>
      <div class="ice-sh"></div>
      <div class="thorn-vine-sh"></div>
      <div class="role-tag" ${id ? `id="rt${id.replace("p", "")}"` : ""} style="display:none"></div>

      <!-- Круглий медальйон: декоративна оправа + 10-сегментна дуга HP + круглий аватар -->
      <div class="pl-disc">
        <svg class="pl-hp-svg" viewBox="0 0 84 84" aria-hidden="true">
          <defs>
            <mask id="${segMaskId}">
              <circle cx="42" cy="42" r="36" fill="none" stroke="#ffffff" stroke-width="7" stroke-dasharray="13.465 3.5" transform="rotate(135 42 42)"/>
            </mask>
          </defs>
          <!-- Підкладка на 10 поділок -->
          <circle class="hp-track" cx="42" cy="42" r="36" fill="none" stroke="rgba(5, 8, 15, 0.9)" stroke-width="6" stroke-dasharray="${arcLen} 226.2" mask="url(#${segMaskId})" transform="rotate(135 42 42)"/>
          <!-- Привид попереднього перегляду шкоди/хілу на дузі -->
          <circle class="hp-ghost-arc" id="gh-arc-${uid}" cx="42" cy="42" r="36" fill="none" stroke="#ff3b3b" stroke-width="6" stroke-dasharray="0 226.2" mask="url(#${segMaskId})" transform="rotate(135 42 42)" style="opacity:0"/>
          <!-- Активна 10-сегментна дуга HP (1 сегмент = 10 HP) -->
          <circle class="hp-fill-arc" cx="42" cy="42" r="36" fill="none" stroke="hsl(120, 82%, 48%)" stroke-width="6" stroke-dasharray="${arcLen} 226.2" mask="url(#${segMaskId})" transform="rotate(135 42 42)"/>
        </svg>
        <div class="pl-av-wrap" ${isMenuPreview ? 'id="prof-medallion" title="Натисни, щоб змінити аватар"' : ""}>${avSvg}</div>
        ${frameSvgHtml}
        ${safeIcicles}
      </div>

      <!-- Компактна капсула HP · Карт на полотні щита -->
      <div class="${hpPillCls}"${hpPillStyle}>
        ${hpDecorHtml}
        <small>${hpText}</small>
        <div class="barw" style="display:none"><div class="bar"><i></i><u class="gh"></u><u class="gf"></u></div><em class="gt"></em></div>
      </div>

      <!-- Охайна табличка нікнейму на нижній частині щита-штандарта -->
      ${(isMenuPreview && !readOnly) ? `
        <div class="pl-nick pl-nick-edit" title="Натисни, щоб змінити нікнейм">
          <input type="text" class="pl-nick-input" id="prof-name-inp" maxlength="14" value="${nick.replace(/"/g, "&quot;")}" aria-label="Нікнейм гравця">
          <span class="pl-nick-pen">${UI_IC.pen}</span>
        </div>
      ` : `<div class="pl-nick"><b>${nick}</b></div>`}

      <!-- Статус-ефекти вертикальним стовпчиком по правому краю щита -->
      <div class="sts pl-side-sts"></div>

      <!-- Покращення вівтаря (Дари Вівтаря) по лівому краю щита -->
      <div class="relic-slots pl-altar-relics">${relicsHtml}</div>
    </div>
  `;
}


function pickWeightedUnique(weightedPool, count) {
  const pool = weightedPool.map(item => ({ t: item.t, r: item.r, w: Math.max(0.1, Number(item.w) || 1) }));
  const picked = [];
  for (let k = 0; k < count && pool.length > 0; k++) {
    const totalW = pool.reduce((sum, it) => sum + it.w, 0);
    let roll = Math.random() * totalW;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].w;
      if (roll <= 0) { idx = i; break; }
    }
    const chosen = pool.splice(idx, 1)[0];
    picked.push({ t: chosen.t, r: chosen.r });
  }
  return picked;
}

function getChapter3WeightedPools(lvl) {
  const effectiveLvl = lvl === 11 ? 3 : lvl === 12 ? 8 : lvl;
  const dmgPool = effectiveLvl <= 3
    ? [
        { t: "p", r: 0, w: 4.4 }, { t: "p", r: 1, w: 4.0 }, { t: "P", r: 0, w: 4.4 },
        { t: "Ц", r: 0, w: 4.0 }, { t: "y", r: 1, w: 4.0 }, { t: "Ю", r: 0, w: 3.4 },
        { t: "Q", r: 1, w: 3.6 }, { t: "Ш", r: 0, w: 3.0 },
        { t: "d", r: 1, w: 1.8 }, { t: "R", r: 1, w: 1.8 }, { t: "U", r: 1, w: 1.8 }, { t: "D", r: 1, w: 1.8 }
      ]
    : effectiveLvl <= 7
    ? [
        { t: "p", r: 1, w: 4.0 }, { t: "p", r: 2, w: 4.4 }, { t: "P", r: 0, w: 3.8 },
        { t: "Ц", r: 0, w: 3.6 }, { t: "y", r: 1, w: 3.8 }, { t: "Q", r: 1, w: 3.4 },
        { t: "l", r: 2, w: 3.8 }, { t: "A", r: 2, w: 3.8 }, { t: "ι", r: 2, w: 4.0 },
        { t: "Й", r: 2, w: 4.0 }, { t: "a", r: 3, w: 3.2 },
        { t: "d", r: 2, w: 1.8 }, { t: "Z", r: 2, w: 1.8 }, { t: "Y", r: 2, w: 1.8 }, { t: "j", r: 2, w: 1.8 }
      ]
    : [
        { t: "p", r: 2, w: 4.0 }, { t: "p", r: 3, w: 4.2 }, { t: "a", r: 3, w: 4.2 },
        { t: "G", r: 3, w: 4.0 }, { t: "q", r: 3, w: 4.0 }, { t: "E", r: 3, w: 3.8 },
        { t: "μ", r: 3, w: 4.0 }, { t: "λ", r: 3, w: 3.8 }, { t: "Л", r: 3, w: 3.8 },
        { t: "Й", r: 2, w: 4.0 }, { t: "ι", r: 2, w: 3.4 }, { t: "A", r: 2, w: 3.4 },
        { t: "d", r: 3, w: 1.8 }, { t: "L", r: 3, w: 1.8 }, { t: "Z", r: 2, w: 1.8 }, { t: "Ї", r: 3, w: 1.8 }
      ];
  const healPool = effectiveLvl <= 3
    ? [
        { t: "g", r: 0, w: 4.0 }, { t: "g", r: 1, w: 3.8 }, { t: "з", r: 0, w: 3.8 },
        { t: "T", r: 1, w: 3.4 }, { t: "F", r: 1, w: 3.0 },
        { t: "h", r: 1, w: 1.8 }, { t: "4", r: 1, w: 1.8 }, { t: "5", r: 1, w: 1.8 }
      ]
    : effectiveLvl <= 7
    ? [
        { t: "g", r: 1, w: 3.8 }, { t: "g", r: 2, w: 4.0 }, { t: "8", r: 2, w: 4.2 },
        { t: "χ", r: 2, w: 3.8 }, { t: "ψ", r: 2, w: 4.0 }, { t: "з", r: 0, w: 3.4 }, { t: "T", r: 1, w: 3.0 },
        { t: "h", r: 2, w: 1.8 }, { t: "H", r: 1, w: 1.8 }, { t: "л", r: 2, w: 1.8 }
      ]
    : [
        { t: "g", r: 2, w: 4.0 }, { t: "g", r: 3, w: 4.0 }, { t: "8", r: 2, w: 4.0 },
        { t: "B", r: 3, w: 4.0 }, { t: "Φ", r: 3, w: 3.8 }, { t: "t", r: 3, w: 3.6 },
        { t: "ψ", r: 2, w: 3.4 }, { t: "n", r: 4, w: 2.2 }, { t: "ш", r: 4, w: 2.2 },
        { t: "h", r: 2, w: 1.8 }, { t: "h", r: 3, w: 1.8 }, { t: "п", r: 3, w: 1.8 }
      ];
  const specPool = effectiveLvl <= 4
    ? [
        { t: "z", r: 2, w: 4.4 }, { t: "i", r: 2, w: 4.4 },
        { t: "s", r: 2, w: 2.0 }, { t: "m", r: 2, w: 2.0 }
      ]
    : effectiveLvl <= 8
    ? [
        { t: "z", r: 2, w: 4.2 }, { t: "i", r: 2, w: 4.2 }, { t: "f", r: 3, w: 4.4 },
        { t: "Θ", r: 3, w: 4.2 }, { t: "Λ", r: 3, w: 3.8 },
        { t: "s", r: 2, w: 1.5 }, { t: "m", r: 2, w: 1.5 }
      ]
    : [
        { t: "f", r: 3, w: 4.4 }, { t: "z", r: 3, w: 4.4 }, { t: "i", r: 3, w: 4.2 },
        { t: "Θ", r: 3, w: 4.4 }, { t: "Λ", r: 3, w: 3.8 }, { t: "e", r: 4, w: 3.4 },
        { t: "s", r: 3, w: 1.5 }, { t: "m", r: 3, w: 1.5 }
      ];
  return { dmgPool, healPool, specPool };
}

function buildCampaignChapter3EnemyDeck(campNode) {
  if (!campNode) return dealPool(1, CUR_ARENA);
  const { dmgPool, healPool, specPool } = getChapter3WeightedPools(campNode.lvl);
  const sigDeck = Array.isArray(campNode.deck) ? campNode.deck : [];
  const mergeWeighted = (basePool, sigCards, sigWeight) => {
    const map = new Map();
    basePool.forEach(c => map.set(`${c.t}:${c.r}`, { t: c.t, r: c.r, w: c.w }));
    sigCards.forEach(c => {
      const k = `${c.t}:${c.r}`;
      const existing = map.get(k);
      if (existing) existing.w += sigWeight;
      else map.set(k, { t: c.t, r: c.r, w: sigWeight });
    });
    return Array.from(map.values());
  };
  const sigDmg = sigDeck.filter(c => !HEAL_CARDS.includes(c.t) && !isSp(c.t));
  const sigHeal = sigDeck.filter(c => HEAL_CARDS.includes(c.t));
  const sigSpec = sigDeck.filter(c => isSp(c.t));
  const chosen = [
    ...pickWeightedUnique(mergeWeighted(dmgPool, sigDmg, 5.5), 6),
    ...pickWeightedUnique(mergeWeighted(healPool, sigHeal, 5.0), 3),
    ...pickWeightedUnique(mergeWeighted(specPool, sigSpec, 6.0), 1)
  ];
  const ord = { d: 0, p: 0, I: 0, J: 0, M: 0, O: 0, Q: 0, R: 0, U: 0, V: 0, X: 0, Y: 0, Z: 0, 7: 0, 9: 0, 0: 0, α: 0, β: 0, γ: 0, δ: 0, ε: 0, ζ: 0, η: 0, θ: 0, ι: 0, κ: 0, λ: 0, μ: 0, ν: 0, ξ: 0, ω: 0, Б: 0, Д: 0, Г: 0, П: 0, Ц: 0, Ж: 0, Ш: 0, Ю: 0, Ф: 0, Й: 0, И: 0, Ч: 0, Щ: 0, Я: 0, Ї: 0, Л: 0, Є: 0, Ґ: 0, Χ: 0, k: 0, b: 0, o: 0, a: 0, v: 0, q: 0, y: 0, j: 0, l: 0, D: 0, A: 0, C: 0, S: 0, P: 0, W: 0, G: 0, L: 0, E: 0, h: 1, g: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, r: 1, t: 1, n: 1, H: 1, F: 1, T: 1, B: 1, K: 1, π: 1, ρ: 1, σ: 1, τ: 1, υ: 1, φ: 1, χ: 1, ψ: 1, Γ: 1, Δ: 1, Φ: 1, Ω: 1, б: 1, г: 1, д: 1, ж: 1, з: 1, и: 1, й: 1, л: 1, м: 1, п: 1, ф: 1, ц: 1, ч: 1, ш: 1, щ: 1 };
  return chosen.sort((a, b) => (ord[a.t] !== undefined ? ord[a.t] : 2) - (ord[b.t] !== undefined ? ord[b.t] : 2) || a.r - b.r);
}

function buildCampaignPlayerDeck(lvl, chapter = 1) {
  if (chapter === 3) {
    const { dmgPool, healPool, specPool } = getChapter3WeightedPools(lvl);
    const chosen = [
      ...pickWeightedUnique(dmgPool, 6),
      ...pickWeightedUnique(healPool, 3),
      ...pickWeightedUnique(specPool, 1)
    ];
    const ord = { d: 0, p: 0, I: 0, J: 0, M: 0, O: 0, Q: 0, R: 0, U: 0, V: 0, X: 0, Y: 0, Z: 0, 7: 0, 9: 0, 0: 0, α: 0, β: 0, γ: 0, δ: 0, ε: 0, ζ: 0, η: 0, θ: 0, ι: 0, κ: 0, λ: 0, μ: 0, ν: 0, ξ: 0, ω: 0, Б: 0, Д: 0, Г: 0, П: 0, Ц: 0, Ж: 0, Ш: 0, Ю: 0, Ф: 0, Й: 0, И: 0, Ч: 0, Щ: 0, Я: 0, Ї: 0, Л: 0, Є: 0, Ґ: 0, Χ: 0, k: 0, b: 0, o: 0, a: 0, v: 0, q: 0, y: 0, j: 0, l: 0, D: 0, A: 0, C: 0, S: 0, P: 0, W: 0, G: 0, L: 0, E: 0, h: 1, g: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, r: 1, t: 1, n: 1, H: 1, F: 1, T: 1, B: 1, K: 1, π: 1, ρ: 1, σ: 1, τ: 1, υ: 1, φ: 1, χ: 1, ψ: 1, Γ: 1, Δ: 1, Φ: 1, Ω: 1, б: 1, г: 1, д: 1, ж: 1, з: 1, и: 1, й: 1, л: 1, м: 1, п: 1, ф: 1, ц: 1, ч: 1, ш: 1, щ: 1 };
    return chosen.sort((a, b) => (ord[a.t] !== undefined ? ord[a.t] : 2) - (ord[b.t] !== undefined ? ord[b.t] : 2) || a.r - b.r);
  }
  const effectiveLvl = lvl === 11 ? 3 : lvl === 12 ? 6 : lvl;
  let dmgPool, healPool, specPool;
  if (chapter === 2) {
    dmgPool = effectiveLvl <= 3
      ? [{ t: "d", r: 1 }, { t: "R", r: 1 }, { t: "U", r: 1 }, { t: "y", r: 1 }, { t: "Q", r: 1 }, { t: "D", r: 1 }, { t: "ζ", r: 1 }, { t: "Ц", r: 0 }, { t: "Ж", r: 0 }, { t: "Ю", r: 0 }]
      : effectiveLvl <= 7
      ? [{ t: "d", r: 1 }, { t: "V", r: 1 }, { t: "X", r: 1 }, { t: "D", r: 1 }, { t: "y", r: 1 }, { t: "η", r: 1 }, { t: "Ф", r: 1 }, { t: "j", r: 2 }, { t: "Z", r: 2 }, { t: "θ", r: 2 }]
      : [{ t: "d", r: 2 }, { t: "Y", r: 2 }, { t: "Z", r: 2 }, { t: "W", r: 2 }, { t: "7", r: 2 }, { t: "ι", r: 2 }, { t: "И", r: 2 }, { t: "d", r: 3 }, { t: "L", r: 3 }, { t: "Ї", r: 3 }];
    healPool = effectiveLvl <= 3
      ? [{ t: "3", r: 1 }, { t: "4", r: 1 }, { t: "h", r: 1 }, { t: "г", r: 0 }, { t: "T", r: 1 }, { t: "F", r: 1 }, { t: "и", r: 1 }]
      : effectiveLvl <= 7
      ? [{ t: "h", r: 1 }, { t: "4", r: 1 }, { t: "5", r: 1 }, { t: "T", r: 1 }, { t: "H", r: 1 }, { t: "и", r: 1 }, { t: "л", r: 2 }, { t: "h", r: 2 }]
      : [{ t: "h", r: 2 }, { t: "g", r: 2 }, { t: "8", r: 2 }, { t: "и", r: 1 }, { t: "л", r: 2 }, { t: "B", r: 3 }, { t: "п", r: 3 }, { t: "ц", r: 3 }];
    specPool = effectiveLvl <= 4
      ? [{ t: "s", r: 2 }, { t: "i", r: 2 }, { t: "m", r: 2 }, { t: "z", r: 2 }]
      : effectiveLvl <= 8
      ? [{ t: "s", r: 2 }, { t: "i", r: 3 }, { t: "m", r: 2 }, { t: "z", r: 3 }, { t: "f", r: 3 }, { t: "Λ", r: 3 }]
      : [{ t: "s", r: 3 }, { t: "i", r: 3 }, { t: "m", r: 3 }, { t: "z", r: 3 }, { t: "x", r: 3 }, { t: "Λ", r: 3 }, { t: "Ξ", r: 3 }];

    const pickUnique = (pool, count) => [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    const chosen = [
      ...pickUnique(dmgPool, 6).map(x => Object.assign({}, x)),
      ...pickUnique(healPool, 3).map(x => Object.assign({}, x)),
      ...pickUnique(specPool, 1).map(x => Object.assign({}, x))
    ];
    const ord = { d: 0, p: 0, I: 0, J: 0, M: 0, O: 0, Q: 0, R: 0, U: 0, V: 0, X: 0, Y: 0, Z: 0, 7: 0, 9: 0, 0: 0, α: 0, β: 0, γ: 0, δ: 0, ε: 0, ζ: 0, η: 0, θ: 0, ι: 0, κ: 0, λ: 0, μ: 0, ν: 0, ξ: 0, ω: 0, Б: 0, Д: 0, Г: 0, П: 0, Ц: 0, Ж: 0, Ш: 0, Ю: 0, Ф: 0, Й: 0, И: 0, Ч: 0, Щ: 0, Я: 0, Ї: 0, Л: 0, Є: 0, Ґ: 0, Χ: 0, k: 0, b: 0, o: 0, a: 0, v: 0, q: 0, y: 0, j: 0, l: 0, D: 0, A: 0, C: 0, S: 0, P: 0, W: 0, G: 0, L: 0, E: 0, h: 1, g: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, r: 1, t: 1, n: 1, H: 1, F: 1, T: 1, B: 1, K: 1, π: 1, ρ: 1, σ: 1, τ: 1, υ: 1, φ: 1, χ: 1, ψ: 1, Γ: 1, Δ: 1, Φ: 1, Ω: 1, б: 1, г: 1, д: 1, ж: 1, з: 1, и: 1, й: 1, л: 1, м: 1, п: 1, ф: 1, ц: 1, ч: 1, ш: 1, щ: 1 };
    return chosen.sort((a, b) => (ord[a.t] !== undefined ? ord[a.t] : 2) - (ord[b.t] !== undefined ? ord[b.t] : 2) || a.r - b.r);
  }
  dmgPool = effectiveLvl <= 3
    ? [{ t: "I", r: 0 }, { t: "J", r: 0 }, { t: "d", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 }, { t: "S", r: 0 }, { t: "p", r: 0 }, { t: "d", r: 1 }]
    : effectiveLvl <= 7
    ? [{ t: "d", r: 1 }, { t: "V", r: 1 }, { t: "Q", r: 1 }, { t: "R", r: 1 }, { t: "U", r: 1 }, { t: "D", r: 1 }, { t: "y", r: 1 }, { t: "p", r: 1 }, { t: "j", r: 2 }]
    : [{ t: "d", r: 2 }, { t: "Y", r: 2 }, { t: "Z", r: 2 }, { t: "W", r: 2 }, { t: "A", r: 2 }, { t: "7", r: 2 }, { t: "p", r: 2 }, { t: "d", r: 3 }, { t: "L", r: 3 }, { t: "Χ", r: 4 }];
  healPool = effectiveLvl <= 3
    ? [{ t: "1", r: 0 }, { t: "2", r: 0 }, { t: "h", r: 0 }, { t: "g", r: 0 }, { t: "б", r: 0 }, { t: "г", r: 0 }, { t: "д", r: 0 }, { t: "ж", r: 0 }, { t: "з", r: 0 }, { t: "3", r: 1 }]
    : effectiveLvl <= 7
    ? [{ t: "h", r: 1 }, { t: "4", r: 1 }, { t: "5", r: 1 }, { t: "6", r: 1 }, { t: "F", r: 1 }, { t: "T", r: 1 }, { t: "H", r: 1 }, { t: "и", r: 1 }, { t: "й", r: 1 }, { t: "л", r: 2 }, { t: "м", r: 2 }]
    : [{ t: "h", r: 2 }, { t: "g", r: 2 }, { t: "8", r: 2 }, { t: "л", r: 2 }, { t: "м", r: 2 }, { t: "B", r: 3 }, { t: "п", r: 3 }, { t: "ф", r: 3 }, { t: "ц", r: 3 }, { t: "ч", r: 4 }, { t: "ш", r: 4 }, { t: "щ", r: 4 }];
  specPool = effectiveLvl <= 4
    ? [{ t: "s", r: 2 }, { t: "m", r: 2 }, { t: "i", r: 2 }, { t: "Υ", r: 2 }]
    : effectiveLvl <= 8
    ? [{ t: "s", r: 2 }, { t: "m", r: 2 }, { t: "z", r: 2 }, { t: "f", r: 3 }, { t: "u", r: 3 }, { t: "Ξ", r: 3 }, { t: "Υ", r: 3 }]
    : [{ t: "s", r: 3 }, { t: "m", r: 3 }, { t: "z", r: 3 }, { t: "x", r: 3 }, { t: "Ξ", r: 3 }, { t: "Υ", r: 4 }, { t: "n", r: 4 }];

  const pickUnique = (pool, count) => [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  const chosen = [...pickUnique(dmgPool, 6), ...pickUnique(healPool, 3), ...pickUnique(specPool, 1)];
  const ord = { d: 0, p: 0, I: 0, J: 0, M: 0, O: 0, Q: 0, R: 0, U: 0, V: 0, X: 0, Y: 0, Z: 0, 7: 0, 9: 0, 0: 0, α: 0, β: 0, γ: 0, δ: 0, ε: 0, ζ: 0, η: 0, θ: 0, ι: 0, κ: 0, λ: 0, μ: 0, ν: 0, ξ: 0, ω: 0, Б: 0, Д: 0, Г: 0, П: 0, Ц: 0, Ж: 0, Ш: 0, Ю: 0, Ф: 0, Й: 0, И: 0, Ч: 0, Щ: 0, Я: 0, Ї: 0, Л: 0, Є: 0, Ґ: 0, Χ: 0, k: 0, b: 0, o: 0, a: 0, v: 0, q: 0, y: 0, j: 0, l: 0, D: 0, A: 0, C: 0, S: 0, P: 0, W: 0, G: 0, L: 0, E: 0, h: 1, g: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, r: 1, t: 1, n: 1, H: 1, F: 1, T: 1, B: 1, K: 1, π: 1, ρ: 1, σ: 1, τ: 1, υ: 1, φ: 1, χ: 1, ψ: 1, Γ: 1, Δ: 1, Φ: 1, Ω: 1, б: 1, г: 1, д: 1, ж: 1, з: 1, и: 1, й: 1, л: 1, м: 1, п: 1, ф: 1, ц: 1, ч: 1, ш: 1, щ: 1 };
  return chosen.sort((a, b) => (ord[a.t] !== undefined ? ord[a.t] : 2) - (ord[b.t] !== undefined ? ord[b.t] : 2) || a.r - b.r);
}

function getActiveCampaignChapter() {
  return window._cfActiveChapter === 3 ? 3 : window._cfActiveChapter === 2 ? 2 : 1;
}

function getCampaignMeta(ch = getActiveCampaignChapter()) {
  if (typeof CAMPAIGN_CHAPTERS_META !== "undefined" && CAMPAIGN_CHAPTERS_META[ch]) {
    return CAMPAIGN_CHAPTERS_META[ch];
  }
  return {
    chapter: 1,
    roman: "I",
    eyebrow: "ШЛЯХ АРЕН · ГЛАВА I",
    title: "МАРМУРОВИЙ ПОЛІС",
    arenaId: "classic",
    nodes: CAMPAIGN_CHAPTER_1,
    chests: [
      { id: "ch1_9",  req: 9,  title: "Скриня Новобранця", sub: "Зелений кейс",     icon: "chest", rarity: "common", rewardKind: "case" },
      { id: "ch1_21", req: 21, title: "Скарб Агори",       sub: "Синій кейс",       icon: "urn",   rarity: "rare",   rewardKind: "case" },
      { id: "ch1_33", req: 33, title: "Лавр Центуріона",   sub: "Фіолетовий кейс",  icon: "crown", rarity: "epic",   rewardKind: "case" }
    ]
  };
}

function getCampaignNodes(ch = getActiveCampaignChapter()) {
  if (ch === 3 && typeof CAMPAIGN_CHAPTER_3 !== "undefined") return CAMPAIGN_CHAPTER_3;
  return (ch === 2 && typeof CAMPAIGN_CHAPTER_2 !== "undefined") ? CAMPAIGN_CHAPTER_2 : CAMPAIGN_CHAPTER_1;
}

function getCampaignState(ch = getActiveCampaignChapter()) {
  if (ch === 3) {
    if (!Array.isArray(PROFILE.campaign3Cleared)) PROFILE.campaign3Cleared = [];
    if (!PROFILE.campaign3Stars || typeof PROFILE.campaign3Stars !== "object") PROFILE.campaign3Stars = {};
    if (!Array.isArray(PROFILE.campaign3Rewards)) PROFILE.campaign3Rewards = [];
    if (!Array.isArray(PROFILE.campaign3ChestsClaimed)) PROFILE.campaign3ChestsClaimed = [];
    return {
      maxLvl: Math.max(1, Math.min(10, Number(PROFILE.campaign3MaxLvl) || 1)),
      cleared: PROFILE.campaign3Cleared,
      stars: PROFILE.campaign3Stars,
      rewards: PROFILE.campaign3Rewards,
      chestsClaimed: PROFILE.campaign3ChestsClaimed
    };
  }
  if (ch === 2) {
    if (!Array.isArray(PROFILE.campaign2Cleared)) PROFILE.campaign2Cleared = [];
    if (!PROFILE.campaign2Stars || typeof PROFILE.campaign2Stars !== "object") PROFILE.campaign2Stars = {};
    if (!Array.isArray(PROFILE.campaign2Rewards)) PROFILE.campaign2Rewards = [];
    if (!Array.isArray(PROFILE.campaign2ChestsClaimed)) PROFILE.campaign2ChestsClaimed = [];
    return {
      maxLvl: Math.max(1, Math.min(10, Number(PROFILE.campaign2MaxLvl) || 1)),
      cleared: PROFILE.campaign2Cleared,
      stars: PROFILE.campaign2Stars,
      rewards: PROFILE.campaign2Rewards,
      chestsClaimed: PROFILE.campaign2ChestsClaimed
    };
  }
  if (!Array.isArray(PROFILE.campaignCleared)) PROFILE.campaignCleared = [];
  if (!PROFILE.campaignStars || typeof PROFILE.campaignStars !== "object") PROFILE.campaignStars = {};
  if (!Array.isArray(PROFILE.campaignRewards)) PROFILE.campaignRewards = [];
  if (!Array.isArray(PROFILE.campaignChestsClaimed)) PROFILE.campaignChestsClaimed = [];
  return {
    maxLvl: Math.max(1, Math.min(10, Number(PROFILE.campaignMaxLvl) || 1)),
    cleared: PROFILE.campaignCleared,
    stars: PROFILE.campaignStars,
    rewards: PROFILE.campaignRewards,
    chestsClaimed: PROFILE.campaignChestsClaimed
  };
}

function isChapter1BossCleared() {
  return Array.isArray(PROFILE.campaignCleared) && PROFILE.campaignCleared.includes(10);
}

function isChapter2BossCleared() {
  return Array.isArray(PROFILE.campaign2Cleared) && PROFILE.campaign2Cleared.includes(10);
}

function isCampaignNodeUnlocked(node, ch = getActiveCampaignChapter()) {
  const st = getCampaignState(ch);
  if (node.isSide) {
    return st.cleared.includes(node.reqLvl);
  }
  return node.lvl <= st.maxLvl;
}

function switchCampaignChapter(targetCh) {
  const nextCh = targetCh === 3 ? 3 : targetCh === 2 ? 2 : 1;
  if (getActiveCampaignChapter() === nextCh) return;
  window._cfActiveChapter = nextCh;
  window._cfZoomedLvl = null;
  window._cfShowChests = false;
  snd("swap");
  renderCampaignMap(true);
}

function claimCampaignChest(chestId, ch = getActiveCampaignChapter()) {
  const meta = getCampaignMeta(ch);
  const st = getCampaignState(ch);
  const chest = (meta.chests || []).find(c => c.id === chestId);
  if (!chest) return;
  const totalStars = Object.values(st.stars || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  if (totalStars < chest.req) return;
  if (st.chestsClaimed.includes(chest.id)) return;

  st.chestsClaimed.push(chest.id);
  if (!Array.isArray(PROFILE.ownedCosmetics)) PROFILE.ownedCosmetics = [];
  if (window.DCARD_MARKET) window.DCARD_MARKET.ensureProfileEconomy(PROFILE);

  if (chest.rewardKind === "ch2_bundle" || chest.rewardKind === "ch3_bundle") {
    const grantedParts = [];
    if (chest.frameId) {
      if (!PROFILE.ownedCosmetics.includes(chest.frameId)) PROFILE.ownedCosmetics.push(chest.frameId);
      grantedParts.push("Рамка «Іній Гіпербореї»");
    }
    if (chest.bannerId) {
      if (!PROFILE.ownedCosmetics.includes(chest.bannerId)) PROFILE.ownedCosmetics.push(chest.bannerId);
      const bn = PL_BANNERS.find(b => b.id === chest.bannerId);
      grantedParts.push(`Щит «${bn ? bn.name : chest.bannerId}»`);
    }
    if (chest.titleId) {
      if (!PROFILE.ownedCosmetics.includes(chest.titleId)) PROFILE.ownedCosmetics.push(chest.titleId);
      const ttl = PROFILE_TITLES.find(t => t.id === chest.titleId);
      grantedParts.push(`Титул «${ttl ? ttl.name : chest.titleId}»`);
    }
    if (Array.isArray(chest.bonusTokens) && chest.bonusTokens.length) {
      if (!PROFILE.tokens || typeof PROFILE.tokens !== "object") {
        PROFILE.tokens = { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 };
      }
      const rarNames = { common: "Звичайних", rare: "Рідкісних", epic: "Епічних", mythic: "Міфічних", legendary: "Легендарних" };
      chest.bonusTokens.forEach(bt => {
        if (bt && bt.rarity && bt.amount > 0) {
          PROFILE.tokens[bt.rarity] = (Number(PROFILE.tokens[bt.rarity]) || 0) + Math.floor(bt.amount);
          grantedParts.push(`+${bt.amount} ${rarNames[bt.rarity] || ""} осколків`);
        }
      });
    }
    saveProfile();
    snd("win");
    renderCampaignMap(false);
    if (chest.caseRarity && window.DCARD_MARKET) {
      window.DCARD_MARKET.openDirectCase(chest.caseRarity);
    }
    if (window.DCARD_MARKET && typeof window.DCARD_MARKET.showToastNotification === "function") {
      window.DCARD_MARKET.showToastNotification(`${chest.title}: ${grantedParts.join(" + ")}`);
    }
  } else {
    saveProfile();
    renderCampaignMap(false);
    if (window.DCARD_MARKET) {
      window.DCARD_MARKET.openDirectCase(chest.rarity || "common");
    }
  }
}

let _pxCam = null;

function stopCampaignCam() {
  if (_pxCam) {
    if (_pxCam.loopHandle) _pxCam.loopHandle.stop();
    if (_pxCam.raf) cancelAnimationFrame(_pxCam.raf);
    if (_pxCam.cleanup) _pxCam.cleanup();
    _pxCam = null;
  }
}

function openCampaignMap(focusLvl = null, focusChapter = null) {
  const ov = $("campaign-ov");
  if (!ov) return;
  if (focusChapter === 1 || focusChapter === 2 || focusChapter === 3) {
    window._cfActiveChapter = focusChapter;
  } else if (!window._cfActiveChapter) {
    window._cfActiveChapter = 1;
  }
  window._cfZoomedLvl = focusLvl !== null ? focusLvl : null;
  window._cfShowChests = false;
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  renderCampaignMap(false);
  snd("swap");
}

function closeCampaignMap() {
  const ov = $("campaign-ov");
  if (!ov) return;
  stopCampaignCam();
  window._cfZoomedLvl = null;
  window._cfShowChests = false;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  snd("throw");
}

function campaignSparkBurst(x, y, cols) {
  const isPerf = (typeof SETTINGS !== "undefined" && SETTINGS.gfx === "perf") || window.matchMedia?.("(max-width: 767px)").matches;
  const count = isPerf ? 7 : 12;
  for (let k = 0; k < count; k++) {
    const p = document.createElement("div");
    const sz = 4 + (k % 2) * 2.5;
    const col = cols[k % cols.length];
    const ang = (Math.PI * 2 * k) / count + (Math.random() - 0.5) * 0.3;
    const dist = 26 + Math.random() * 40;
    const dx = Math.cos(ang) * dist;
    const dy = Math.sin(ang) * dist;
    p.style.cssText = `position:fixed;left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${col};z-index:120;pointer-events:none;will-change:transform,opacity`;
    document.body.appendChild(p);
    if (p.animate) {
      p.animate([
        { transform: "translate3d(0,0,0) scale(1.15)", opacity: 1 },
        { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(0.2)`, opacity: 0 }
      ], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).onfinish = () => p.remove();
    } else {
      setTimeout(() => p.remove(), 420);
    }
  }
}

// Побудова ортогональних рейок Crownfall із чіткими 45° зрізами на згинах та координатами заклепок
function buildCrownfallRailPath(pts, chamfer = 18) {
  if (!pts || pts.length < 2) return { d: "", bends: [] };
  if (pts.length === 2) {
    return { d: `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`, bends: [] };
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  const bends = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const dx1 = x1 - x0, dy1 = y1 - y0;
    const dx2 = x2 - x1, dy2 = y2 - y1;
    const l1 = Math.hypot(dx1, dy1) || 1;
    const l2 = Math.hypot(dx2, dy2) || 1;
    const ch = Math.min(chamfer, l1 * 0.35, l2 * 0.35);
    const ax = x1 - (dx1 / l1) * ch;
    const ay = y1 - (dy1 / l1) * ch;
    const bx = x1 + (dx2 / l2) * ch;
    const by = y1 + (dy2 / l2) * ch;
    d += ` L ${ax.toFixed(1)} ${ay.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
    bends.push([(ax + bx) / 2, (ay + by) / 2]);
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return { d, bends };
}

// Ортогональні маршрути між усіма 12 вузлами на карті 2000×1250
const CROWNFALL_EDGE_WAYPOINTS = {
  "1-2":  [[310, 990], [540, 990]],
  "2-3":  [[540, 990], [740, 990], [740, 850]],
  "2-11": [[540, 990], [540, 740], [340, 740], [340, 540]],
  "3-4":  [[740, 850], [740, 720], [960, 720]],
  "4-5":  [[960, 720], [1180, 720]],
  "5-12": [[1180, 720], [1180, 1030]],
  "5-6":  [[1180, 720], [1410, 720]],
  "6-7":  [[1410, 720], [1670, 720], [1670, 610]],
  "7-8":  [[1670, 610], [1670, 390]],
  "8-9":  [[1670, 390], [1350, 390], [1350, 315]],
  "9-10": [[1350, 315], [1350, 195], [1690, 195]]
};

// Органічні звивисті гірські стежки (cubic-bezier) Глави II — жодних прямих кутів 90°!
const HYPERBOREA_CURVE_PATHS = {
  "1-2":  { d: "M 360 315 C 430 345, 395 445, 470 525", runes: [[412, 405], [442, 470]] },
  "2-11": { d: "M 470 525 C 495 625, 365 695, 415 895", runes: [[445, 650], [405, 780]] },
  "2-3":  { d: "M 470 525 C 540 585, 610 615, 690 695", runes: [[585, 608]] },
  "3-4":  { d: "M 690 695 C 745 775, 825 785, 895 880", runes: [[795, 795]] },
  "4-5":  { d: "M 895 880 C 965 955, 1055 985, 1140 955", runes: [[1022, 950]] },
  "5-6":  { d: "M 1140 955 C 1235 940, 1300 915, 1385 840", runes: [[1270, 912]] },
  "6-7":  { d: "M 1385 840 C 1480 805, 1595 745, 1565 650", runes: [[1512, 762]] },
  "7-12": { d: "M 1565 650 C 1655 645, 1735 585, 1840 560", runes: [[1700, 610]] },
  "7-8":  { d: "M 1565 650 C 1515 565, 1435 555, 1335 505", runes: [[1458, 565]] },
  "8-9":  { d: "M 1335 505 C 1295 415, 1465 405, 1525 315", runes: [[1410, 412]] },
  "9-10": { d: "M 1525 315 C 1495 215, 1315 275, 1185 235", runes: [[1378, 255], [1280, 248]] }
};

function getRewardMiniVisual(node) {
  if (node.rewardType === "case" && window.DCARD_MARKET) {
    return `<span class="cf-rw-case">${window.DCARD_MARKET.chestSvg(node.caseRarity || "common", false)}</span>`;
  }
  if (node.rewardType === "banner") {
    const bn = PL_BANNERS.find(b => b.id === node.rewardId);
    return `<span class="cf-rw-swatch" style="background:${bn ? bn.preview : "linear-gradient(135deg,#475569,#0f172a)"}"></span>`;
  }
  if (node.rewardType === "avatar") {
    const av = AVATARS.find(a => a.id === node.rewardId);
    return `<span class="cf-rw-av">${av ? av.svg : AV_SVG[0]}</span>`;
  }
  return `<span class="cf-rw-crown">${UI_IC.crown}</span>`;
}

function getHeroHomeNode(ch = getActiveCampaignChapter()) {
  const nodes = getCampaignNodes(ch);
  const st = getCampaignState(ch);
  if (window._cfZoomedLvl) {
    const sel = nodes.find(n => n.lvl === window._cfZoomedLvl);
    if (sel && isCampaignNodeUnlocked(sel, ch)) return sel;
  }
  const frontier = nodes.find(n => !n.isSide && n.lvl === st.maxLvl);
  if (frontier) return frontier;
  const lastDone = [...nodes].reverse().find(n => st.cleared.includes(n.lvl));
  return lastDone || nodes[0];
}

function moveHeroTokenToNode(node) {
  const token = $("cf-hero-token");
  if (!token || !node) return;
  token.style.transform = `translate3d(${node.x}px, ${node.y}px, 0)`;
  token.classList.remove("is-gliding");
  void token.offsetWidth;
  token.classList.add("is-gliding");
}

function launchCampaignBattleDirect(ch, lvl) {
  CAMPAIGN = { chapter: ch, lvl };
  TOUR = null;
  isPaused = false;
  closeCampaignMap();
  start(2);
}

function updateCampaignNodeSelectionUI() {
  const ch = getActiveCampaignChapter();
  const meta = getCampaignMeta(ch);
  const nodes = getCampaignNodes(ch);
  const st = getCampaignState(ch);
  const zoomedLvl = window._cfZoomedLvl;
  const root = document.querySelector(".cf-ow-root");
  if (root) root.classList.toggle("is-zoomed", !!zoomedLvl);

  document.querySelectorAll(".cf-ow-node[data-cfnode]").forEach(btn => {
    const lvl = parseInt(btn.getAttribute("data-cfnode"), 10);
    btn.classList.toggle("is-selected", lvl === zoomedLvl);
  });

  document.querySelectorAll(".cf-trophy-item[data-cfnode]").forEach(btn => {
    const lvl = parseInt(btn.getAttribute("data-cfnode"), 10);
    btn.classList.toggle("is-selected", lvl === zoomedLvl);
  });

  const hint = $("cf-hint-bar");
  if (hint) hint.classList.toggle("is-hidden", !!zoomedLvl);

  const heroNode = getHeroHomeNode(ch);
  moveHeroTokenToNode(heroNode);

  const cardSlot = $("cf-zoom-card-slot");
  if (!cardSlot) return;

  const curNode = zoomedLvl ? nodes.find(n => n.lvl === zoomedLvl) : null;
  if (!curNode) {
    const existing = cardSlot.querySelector(".cf-duel-card");
    if (existing) {
      existing.classList.add("is-closing");
      setTimeout(() => {
        if (!window._cfZoomedLvl && cardSlot) cardSlot.innerHTML = "";
      }, 220);
    } else {
      cardSlot.innerHTML = "";
    }
    return;
  }

  const curUnlocked = isCampaignNodeUnlocked(curNode, ch);
  const starsMap = st.stars || {};
  const cleared = st.cleared || [];
  const isDone = cleared.includes(curNode.lvl);
  const stCount = starsMap[curNode.lvl] || (isDone ? 3 : 0);
  const rewardClaimed = (st.rewards || []).includes(curNode.rewardId);
  const bossAvSvg = AV_SVG[curNode.crestIdx] || AV_SVG[0];
  const bossBn = PL_BANNERS[curNode.bannerIdx] || PL_BANNERS[0];

  const starsHtml = `<div class="cf-dc-stars" title="Зірки рівня (${stCount}/3)">${[1, 2, 3].map(i => `<span class="${i <= stCount ? "lit" : ""}">${UI_IC.star}</span>`).join("")}</div>`;

  const enemyWeapons = curNode.deck.slice(0, 6).map(c => `
    <span class="cf-dc-wpn" style="--rc:${R[c.r].c}" title="${cardName(c)} (${R[c.r].n})">
      ${iconFor(c)}<span>${cardName(c)}</span>
    </span>
  `).join("");

  const badgeText = curNode.isSide
    ? `${UI_IC.diamond} ТАЄМНЕ ВИПРОБУВАННЯ`
    : curNode.lvl === 10
    ? `${UI_IC.crown} ФІНАЛ ГЛАВИ ${meta.roman}`
    : curNode.isBoss
    ? `${UI_IC.shield} ${ch === 3 ? "МІНІБОС ЛІГВА ГІДРИ" : ch === 2 ? "МІНІБОС КУЗНІ ЛЬОДУ" : "МІНІБОС ПЕРЕПРАВИ"}`
    : `РІВЕНЬ ${curNode.lvl} · ГЛАВА ${meta.roman}`;

  const lockHint = curNode.isSide
    ? `${UI_IC.lock} Пройди рівень ${curNode.reqLvl}`
    : `${UI_IC.lock} Пройди рівень ${Math.max(1, curNode.lvl - 1)}`;

  const arenaNoteHtml = ch === 2
    ? `<div class="cf-dc-arena-tag">${UI_IC.snow}<span>Арена: <b>Вічні мерзлоти</b> (лікування −25% · крижаний вітер)</span></div>`
    : ch === 3
    ? `<div class="cf-dc-arena-tag is-swamp-tag">${UI_IC.flask}<span>Арена: <b>Болото Гідри</b> (частіше карти ефектів · ефекти +1 коло)</span></div>`
    : "";

  const passiveHtml = curNode.bossPassive
    ? `<div class="cf-dc-passive"><b>${ch === 3 ? UI_IC.skull : UI_IC.wind} ПАСИВ БОСА · ${curNode.bossPassive.name.toUpperCase()}</b><span>${curNode.bossPassive.desc}</span></div>`
    : "";

  cardSlot.innerHTML = `
    <div class="cf-duel-card ${ch === 2 ? "is-frost-card" : ""} ${curNode.isBoss ? "is-boss-card" : ""} ${curNode.isSide ? "is-side-card" : ""}" id="cf-duel-card">
      <div class="cf-dc-drag-pill" aria-hidden="true"></div>
      <div class="cf-dc-top">
        <span class="cf-dc-badge">${badgeText}</span>
        <button type="button" class="cf-dc-close" id="btn-cf-unzoom" title="Закрити">${UI_IC.close}</button>
      </div>

      <div class="cf-dc-hero">
        <div class="cf-dc-portrait" style="background:${bossBn.preview}">
          <div class="cf-dc-portrait-ring">${bossAvSvg}</div>
        </div>
        <div class="cf-dc-hero-info">
          <h3 class="cf-dc-title">${curNode.title}</h3>
          <div class="cf-dc-boss-name">${curNode.boss}</div>
          <div class="cf-dc-stats-row">
            <span class="cf-dc-stat hp">${UI_IC.heart} ${curNode.hp} HP</span>
            ${curNode.shield ? `<span class="cf-dc-stat sh">${UI_IC.shield} +${curNode.shield}</span>` : ""}
            ${starsHtml}
          </div>
        </div>
      </div>

      ${arenaNoteHtml}
      ${passiveHtml}
      <p class="cf-dc-lore">«${curNode.lore}»</p>

      <div class="cf-dc-sec-lbl">${UI_IC.swords} АРСЕНАЛ СУПЕРНИКА</div>
      <div class="cf-dc-wpns">${enemyWeapons}</div>

      <div class="cf-dc-reward ${rewardClaimed ? "is-claimed" : ""}">
        <div class="cf-dc-rw-ico">${getRewardMiniVisual(curNode)}</div>
        <div class="cf-dc-rw-text">
          <small>${rewardClaimed ? `ТРОФЕЙ ОТРИМАНО ${UI_IC.check}` : "НАГОРОДА ЗА ПЕРЕМОГУ"}</small>
          <b>${curNode.rewardLabel}</b>
        </div>
      </div>

      <button type="button" class="cf-dc-fight-btn" id="btn-cf-fight" ${!curUnlocked ? "disabled" : ""}>
        ${!curUnlocked ? lockHint : isDone ? `${UI_IC.swords} ПЕРЕГРАТИ БІЙ` : `${UI_IC.swords} У БІЙ!`}
      </button>
    </div>
  `;

  const unzoomBtn = $("btn-cf-unzoom");
  if (unzoomBtn) {
    unzoomBtn.onclick = (ev) => {
      ev.stopPropagation();
      selectCampaignNode(null, true);
    };
  }

  const fightBtn = $("btn-cf-fight");
  if (fightBtn) {
    fightBtn.onclick = (ev) => {
      ev.stopPropagation();
      if (!curUnlocked) return;
      launchCampaignBattleDirect(ch, curNode.lvl);
    };
  }
}

function updateCampaignChestsUI() {
  const slot = $("cf-chests-slot");
  if (!slot) return;
  if (!window._cfShowChests) {
    slot.innerHTML = "";
    return;
  }
  const ch = getActiveCampaignChapter();
  const meta = getCampaignMeta(ch);
  const st = getCampaignState(ch);
  const totalStars = Object.values(st.stars || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  const chests = meta.chests || [];
  slot.innerHTML = `
    <div class="cf-chests-pop ${ch === 2 ? "is-frost-pop" : ""}" id="cf-chests-pop">
      <div class="cf-cp-head">
        <span>${ch === 2 ? UI_IC.snow : UI_IC.diamond} СКРИНІ · ${meta.title}</span>
        <button type="button" class="cf-dc-close" id="btn-cf-chests-close">${UI_IC.close}</button>
      </div>
      ${chests.map(chItem => {
        const ready = totalStars >= chItem.req;
        const claimed = st.chestsClaimed.includes(chItem.id);
        const ico = (ch === 2 || ch === 3)
          ? (UI_IC[chItem.icon] || UI_IC.chest)
          : (window.DCARD_MARKET ? window.DCARD_MARKET.chestSvg(chItem.rarity, claimed) : UI_IC.chest);
        return `
          <div class="cf-ms-row ${ready ? "ready" : ""} ${claimed ? "claimed" : ""}">
            <span class="cf-ms-ico">${ico}</span>
            <div class="cf-ms-info"><b>${chItem.title}</b><small>${chItem.sub}</small></div>
            ${claimed
              ? `<span class="cf-ms-req">${UI_IC.check} Відкрито</span>`
              : ready
                ? `<button type="button" class="cf-ms-claim-btn" data-camp-chest="${chItem.id}">Відкрити</button>`
                : `<span class="cf-ms-req">${totalStars}/${chItem.req}${UI_IC.star}</span>`
            }
          </div>`;
      }).join("")}
    </div>
  `;
  const closeC = $("btn-cf-chests-close");
  if (closeC) {
    closeC.onclick = (ev) => {
      ev.stopPropagation();
      window._cfShowChests = false;
      snd("throw");
      updateCampaignChestsUI();
    };
  }
  slot.querySelectorAll("[data-camp-chest]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const cid = btn.getAttribute("data-camp-chest");
      claimCampaignChest(cid, ch);
    };
  });
}

function selectCampaignNode(lvl, zoomBackOut = false) {
  const ch = getActiveCampaignChapter();
  const nodes = getCampaignNodes(ch);
  const prevLvl = window._cfZoomedLvl;
  window._cfZoomedLvl = lvl;
  window._cfShowChests = false;
  updateCampaignChestsUI();
  updateCampaignNodeSelectionUI();

  if (!_pxCam) return;
  if (lvl) {
    const node = nodes.find(n => n.lvl === lvl);
    if (node) {
      const vw = _pxCam.vw();
      const vh = _pxCam.vh();
      const isMob = vw < 840;
      const targetScale = isMob ? 0.92 : 1.15;
      const anchorX = isMob ? vw * 0.5 : (265 + (vw - 265 - 385) * 0.5);
      const anchorY = isMob ? vh * 0.30 : vh * 0.48;
      _pxCam.flyTo(node.x, node.y, targetScale, anchorX, anchorY);
    }
    snd("swap");
  } else if (zoomBackOut && prevLvl) {
    const node = nodes.find(n => n.lvl === prevLvl);
    const overviewScale = _pxCam.overviewScale();
    const isMob = _pxCam.vw() < 840;
    const anchorX = isMob ? _pxCam.vw() * 0.5 : (_pxCam.vw() + 240) * 0.5;
    if (node) {
      _pxCam.flyTo(node.x, node.y, overviewScale, anchorX, _pxCam.vh() * 0.5);
    } else {
      _pxCam.resetView();
    }
    snd("throw");
  }
}

// ===== ОПТИМІЗОВАНИЙ РУШІЙ МАПИ «ШЛЯХ АРЕН»: ПРОГРАМНЕ ЗАПІКАННЯ ЛАНДШАФТУ У CANVAS =====
const _campaignTerrainCache = new Map();
const _campaignTerrainPending = new Map();
let _campaignBakeSeq = 0;

function buildCrownfallTerrainSvg() {
  const oliveTrees = [
    [185, 865, 1.05], [225, 825, 0.9], [415, 880, 1.0], [455, 845, 0.85], [645, 795, 1.1],
    [685, 765, 0.92], [795, 920, 1.05], [835, 875, 0.88], [625, 930, 0.95], [715, 965, 1.0],
    [1040, 610, 0.95], [1085, 580, 1.08], [1305, 595, 0.95], [1345, 855, 1.05], [1485, 845, 1.0],
    [1525, 805, 0.85], [1055, 865, 1.0], [1015, 920, 0.92], [1280, 965, 0.95]
  ];
  const cypressTrees = [
    [1520, 415, 1.0], [1555, 370, 1.1], [1595, 325, 1.0], [1740, 345, 1.05], [1780, 395, 0.95],
    [1755, 445, 1.0], [1460, 290, 0.95], [1235, 345, 1.05], [1215, 290, 0.95], [1445, 185, 1.0],
    [1805, 255, 1.0], [260, 520, 0.92], [415, 515, 0.95], [385, 465, 0.85]
  ];

  const treesSvg = oliveTrees.map(([x, y, s]) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="6" cy="13" rx="16" ry="8" fill="#041512" opacity="0.45"/>
      <rect x="-2.5" y="2" width="5" height="11" rx="1.5" fill="#4e3424"/>
      <circle cx="-7" cy="-2" r="12" fill="#1b4d3e"/>
      <circle cx="7" cy="-1" r="11" fill="#174236"/>
      <circle cx="0" cy="-8" r="14" fill="#2a6b54"/>
    </g>
  `).join("") + cypressTrees.map(([x, y, s]) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="5" cy="13" rx="10" ry="5" fill="#031110" opacity="0.48"/>
      <rect x="-2" y="4" width="4" height="9" fill="#3f2718"/>
      <path d="M 0 -26 C 10 -13 11 2 0 8 C -11 2 -10 -13 0 -26 Z" fill="#1b5949"/>
    </g>
  `).join("");

  const waveCoords = [
    [140, 290], [240, 340], [640, 390], [780, 290], [870, 560], [660, 620],
    [170, 740], [880, 1080], [960, 960], [1480, 1060], [1810, 920], [1860, 540]
  ];
  const seaWaves = waveCoords.map(([x, y]) => `
    <path d="M ${x - 26} ${y} Q ${x - 13} ${y - 5} ${x} ${y} T ${x + 26} ${y}" fill="none" stroke="#5eead4" stroke-width="1.6" stroke-linecap="round" opacity="0.24"/>
  `).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1250" width="2000" height="1250">
    <defs>
      <radialGradient id="cfSeaBg" cx="52%" cy="48%" r="65%">
        <stop offset="0%" stop-color="#0f3c4c"/>
        <stop offset="52%" stop-color="#092735"/>
        <stop offset="100%" stop-color="#04121b"/>
      </radialGradient>
      <radialGradient id="cfShallowGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#0d9488" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cfCliffDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="55%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#0b111c"/>
      </linearGradient>
      <linearGradient id="cfGrass1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2d5f4e"/>
        <stop offset="60%" stop-color="#1e4439"/>
        <stop offset="100%" stop-color="#142f2a"/>
      </linearGradient>
      <linearGradient id="cfGrass2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#366c56"/>
        <stop offset="65%" stop-color="#224c3e"/>
        <stop offset="100%" stop-color="#17352e"/>
      </linearGradient>
      <linearGradient id="cfBasalt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3a2d36"/>
        <stop offset="100%" stop-color="#120d14"/>
      </linearGradient>
      <linearGradient id="cfMarbleTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#eae2ce"/>
        <stop offset="60%" stop-color="#cfc3a8"/>
        <stop offset="100%" stop-color="#a89b80"/>
      </linearGradient>
      <linearGradient id="cfMarbleWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9e9278"/>
        <stop offset="100%" stop-color="#5c5343"/>
      </linearGradient>
      <linearGradient id="cfCapitolRoof" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
      <radialGradient id="cfLavaGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="cfArcaneGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0d9488" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="cfSunAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="2000" height="1250" fill="url(#cfSeaBg)"/>
    <g transform="translate(1820, 1085)" opacity="0.2">
      <circle r="72" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 4"/>
      <polygon points="0,-68 9,-9 68,0 9,9 0,68 -9,9 -68,0 -9,-9" fill="#fde047" opacity="0.45"/>
    </g>
    ${seaWaves}

    <ellipse cx="500" cy="965" rx="440" ry="260" fill="url(#cfShallowGlow)"/>
    <ellipse cx="340" cy="540" rx="195" ry="155" fill="url(#cfShallowGlow)"/>
    <ellipse cx="1370" cy="770" rx="480" ry="360" fill="url(#cfShallowGlow)"/>
    <ellipse cx="1520" cy="275" rx="440" ry="240" fill="url(#cfShallowGlow)"/>

    <g>
      <path d="M 118 980 C 110 850 220 770 390 775 C 510 778 585 735 710 740 C 815 745 865 820 845 925 C 825 1030 740 1120 570 1138 C 380 1158 140 1110 118 980 Z" fill="none" stroke="#5eead4" stroke-width="2.5" stroke-dasharray="18 14" opacity="0.34"/>
      <path d="M 135 985 C 128 875 235 805 395 810 C 515 814 590 772 708 776 C 805 780 848 845 830 945 C 812 1042 732 1126 570 1142 C 392 1160 155 1112 135 985 Z" fill="url(#cfCliffDark)"/>
      <path d="M 142 1015 L 220 1095 L 440 1140 L 660 1122 L 808 1018 L 828 945 L 790 1005 L 650 1078 L 435 1094 L 225 1052 Z" fill="#09101a" opacity="0.5"/>
      <path d="M 142 945 C 138 840 242 778 398 782 C 515 785 592 744 708 748 C 802 752 842 812 825 906 C 808 998 725 1075 568 1090 C 395 1106 160 1062 142 945 Z" fill="url(#cfGrass1)" stroke="#4c8c72" stroke-width="2"/>
    </g>

    <g>
      <path d="M 625 832 C 625 785 680 764 745 768 C 804 772 822 815 814 868 C 806 916 742 938 682 928 C 638 920 625 878 625 832 Z" fill="#1b3a34"/>
      <path d="M 630 818 C 630 774 682 754 744 758 C 800 762 816 802 808 852 C 800 896 740 916 684 908 C 642 900 630 860 630 818 Z" fill="url(#cfGrass2)" stroke="#5ba385" stroke-width="1.5"/>
      <g transform="translate(658, 902) rotate(-18)">
        <rect x="0" y="0" width="38" height="26" rx="2" fill="#8b8270" stroke="#474137" stroke-width="1.2"/>
        <line x1="2" y1="7" x2="36" y2="7" stroke="#d9d0bc" stroke-width="2"/>
        <line x1="2" y1="15" x2="36" y2="15" stroke="#d9d0bc" stroke-width="2"/>
      </g>
    </g>

    <g transform="translate(132, 1020)">
      <rect x="0" y="14" width="112" height="24" rx="3" fill="#6b4426" stroke="#3b2210" stroke-width="2"/>
      <g transform="translate(-26, 48) rotate(-12)">
        <path d="M 0 12 C 18 -2 68 -2 92 12 C 74 26 22 26 0 12 Z" fill="#5c3318" stroke="#d4a24a" stroke-width="1.8"/>
        <rect x="34" y="4" width="22" height="16" rx="3" fill="#991b1b" stroke="#fde047" stroke-width="1.2"/>
        <line x1="45" y1="-8" x2="45" y2="28" stroke="#fef08a" stroke-width="2.2"/>
      </g>
    </g>

    <g>
      <rect x="200" y="925" width="405" height="122" rx="14" fill="url(#cfMarbleWall)"/>
      <rect x="200" y="915" width="405" height="120" rx="14" fill="url(#cfMarbleTop)" stroke="#f5eedc" stroke-width="2"/>
      <g transform="translate(245, 962)">
        <circle r="30" fill="#a89b80" stroke="#f5eedc" stroke-width="2.5"/>
        <circle r="22" fill="#0e7490" stroke="#67e8f9" stroke-width="1.5"/>
        <circle r="10" fill="#22d3ee" opacity="0.5"/>
      </g>
      <g>
        ${[385, 430, 475, 520, 565].map(cx => `
          <circle cx="${cx}" cy="932" r="8" fill="#f8f4e8" stroke="#a89b80" stroke-width="1.8"/>
          <circle cx="${cx}" cy="1020" r="8" fill="#f8f4e8" stroke="#a89b80" stroke-width="1.8"/>
        `).join("")}
      </g>
      <g transform="translate(278, 868) rotate(-8)">
        <polygon points="0,4 50,0 52,36 2,38" fill="#c2593b" stroke="#f6e6cc" stroke-width="1.6"/>
      </g>
      <g transform="translate(342, 858) rotate(5)">
        <polygon points="0,2 44,0 46,32 2,34" fill="#e5d5b5" stroke="#8f7a5a" stroke-width="1.6"/>
      </g>
    </g>

    <g>
      <path d="M 218 555 C 208 475 268 420 348 424 C 428 428 476 484 468 558 C 460 628 395 668 322 664 C 254 660 226 615 218 555 Z" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-dasharray="14 12" opacity="0.38"/>
      <path d="M 232 560 C 224 490 278 442 348 446 C 418 450 458 498 450 562 C 442 624 388 656 324 652 C 264 648 238 608 232 560 Z" fill="url(#cfCliffDark)"/>
      <path d="M 236 534 C 228 468 280 426 346 430 C 414 434 452 478 444 538 C 436 594 386 624 324 620 C 266 616 242 580 236 534 Z" fill="#18353b" stroke="#5eead4" stroke-width="1.8"/>
      <circle cx="340" cy="540" r="76" fill="url(#cfArcaneGlow)"/>
      <circle cx="340" cy="540" r="56" fill="none" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="7 5" opacity="0.72"/>
      <polygon points="340,468 354,492 340,510 326,492" fill="#34d399" stroke="#ecfdf5" stroke-width="1.6"/>
    </g>

    <g>
      <path d="M 995 660 C 1020 535 1210 492 1425 508 C 1610 522 1815 548 1835 665 C 1852 768 1755 868 1595 886 C 1455 902 1355 918 1308 1030 C 1272 1118 1192 1152 1118 1132 C 1035 1110 1022 995 1035 892 C 982 842 978 742 995 660 Z" fill="none" stroke="#5eead4" stroke-width="2.5" stroke-dasharray="18 14" opacity="0.34"/>
      <path d="M 1012 675 C 1035 562 1215 524 1425 538 C 1598 550 1796 575 1814 680 C 1830 778 1738 874 1588 892 C 1448 908 1350 924 1302 1035 C 1268 1115 1192 1146 1122 1126 C 1046 1104 1038 996 1048 896 C 998 848 996 752 1012 675 Z" fill="url(#cfCliffDark)"/>
      <path d="M 1018 642 C 1040 534 1218 498 1422 512 C 1592 524 1788 548 1806 648 C 1820 738 1732 828 1585 844 C 1445 860 1344 878 1296 986 C 1262 1062 1192 1094 1124 1076 C 1052 1056 1044 956 1054 858 C 1004 812 1002 718 1018 642 Z" fill="url(#cfGrass1)" stroke="#4d8f75" stroke-width="2"/>
      <path d="M 1542 528 C 1658 532 1788 558 1804 648 C 1816 716 1756 792 1658 820 C 1575 812 1534 744 1530 662 C 1528 602 1532 558 1542 528 Z" fill="url(#cfBasalt)" stroke="#fb923c" stroke-width="1.5" stroke-opacity="0.45"/>
    </g>

    <g>
      <rect x="852" y="756" width="32" height="32" rx="4" fill="#334155"/>
      <rect x="944" y="756" width="32" height="34" rx="4" fill="#334155"/>
      <rect x="1036" y="756" width="32" height="32" rx="4" fill="#334155"/>
      <rect x="802" y="742" width="298" height="22" rx="4" fill="url(#cfMarbleWall)"/>
      <rect x="802" y="688" width="298" height="58" rx="6" fill="url(#cfMarbleTop)" stroke="#f8f2e4" stroke-width="2.2"/>
      ${[[832, 684], [832, 748], [1068, 684], [1068, 748]].map(([bx, by]) => `
        <circle cx="${bx}" cy="${by}" r="8.5" fill="#78350f" stroke="#fde047" stroke-width="2"/>
        <circle cx="${bx}" cy="${by}" r="4" fill="#fb923c"/>
      `).join("")}
    </g>

    <g>
      <rect x="1088" y="646" width="218" height="154" rx="14" fill="url(#cfMarbleWall)"/>
      <rect x="1088" y="638" width="218" height="150" rx="14" fill="url(#cfMarbleTop)" stroke="#f5eedc" stroke-width="2"/>
      <polygon points="1098,600 1152,594 1156,630 1102,634" fill="#4f46e5" stroke="#e0e7ff" stroke-width="1.5"/>
      <polygon points="1176,590 1232,588 1234,624 1178,626" fill="#b45309" stroke="#fef3c7" stroke-width="1.5"/>
      <polygon points="1248,604 1296,600 1298,634 1250,636" fill="#be123c" stroke="#ffe4e6" stroke-width="1.5"/>
      <path d="M 1110 632 Q 1190 662 1280 634" fill="none" stroke="#fef08a" stroke-width="1.4" opacity="0.85"/>
      <polygon points="1145,642 1157,645 1149,656" fill="#34d399"/>
      <polygon points="1182,647 1195,648 1188,660" fill="#fbbf24"/>
      <polygon points="1220,645 1232,643 1227,656" fill="#f43f5e"/>
    </g>

    <g transform="translate(1180, 1030)">
      <circle r="66" fill="url(#cfArcaneGlow)" opacity="0.75"/>
      <polygon points="-58,-44 58,-44 66,34 0,58 -66,34" fill="#1e293b" stroke="#94a3b8" stroke-width="2.2"/>
      <polygon points="-46,-34 46,-34 52,24 0,44 -52,24" fill="#0f172a" stroke="#c084fc" stroke-width="1.5" stroke-dasharray="6 4"/>
    </g>

    <g transform="translate(1410, 720)">
      <circle r="76" fill="#7c725d" stroke="#eae2ce" stroke-width="3"/>
      <circle r="62" fill="#b8a98a" stroke="#6b614e" stroke-width="2"/>
      <circle r="48" fill="#c9a870" stroke="#7c5d32" stroke-width="1.5"/>
    </g>

    <g transform="translate(1670, 610)">
      <circle cx="52" cy="12" r="88" fill="url(#cfLavaGlow)"/>
      <path d="M 35 -25 L 72 4 L 106 -12 M 64 26 L 96 58 L 118 46" fill="none" stroke="#f97316" stroke-width="4" stroke-linecap="round"/>
      <polygon points="34,-48 112,-34 104,24 28,14" fill="#3b262a" stroke="#fb923c" stroke-width="2"/>
      <circle cx="72" cy="-10" r="18" fill="#181214" stroke="#f97316" stroke-width="2.5"/>
      <circle cx="72" cy="-10" r="9" fill="#fde047"/>
    </g>

    <g>
      <rect x="1636" y="438" width="68" height="126" rx="5" fill="url(#cfMarbleWall)"/>
      <rect x="1642" y="438" width="56" height="126" rx="4" fill="url(#cfMarbleTop)" stroke="#f8f2e4" stroke-width="2"/>
      <path d="M 1110 300 C 1115 165 1275 82 1515 74 C 1735 68 1898 135 1905 268 C 1912 396 1812 486 1650 488 C 1495 490 1385 452 1265 446 C 1162 440 1106 382 1110 300 Z" fill="none" stroke="#5eead4" stroke-width="2.5" stroke-dasharray="18 14" opacity="0.36"/>
      <path d="M 1126 312 C 1132 186 1286 108 1518 102 C 1726 96 1882 158 1888 280 C 1894 398 1798 476 1648 478 C 1498 480 1392 444 1274 438 C 1178 432 1122 384 1126 312 Z" fill="url(#cfCliffDark)"/>
      <path d="M 1132 280 C 1138 158 1290 86 1516 80 C 1722 74 1874 134 1880 248 C 1886 356 1792 432 1646 434 C 1498 436 1394 402 1278 396 C 1184 390 1128 346 1132 280 Z" fill="url(#cfGrass2)" stroke="#5ba385" stroke-width="2"/>
      <path d="M 1275 215 C 1275 135 1415 95 1615 96 C 1785 98 1855 152 1848 242 C 1842 320 1745 352 1595 344 C 1445 336 1275 305 1275 215 Z" fill="url(#cfMarbleWall)"/>
      <path d="M 1275 198 C 1275 122 1415 84 1615 86 C 1785 88 1852 140 1846 226 C 1840 302 1745 332 1595 324 C 1445 316 1275 286 1275 198 Z" fill="url(#cfMarbleTop)" stroke="#fffbeb" stroke-width="2.4"/>
    </g>

    <g transform="translate(1316, 286)">
      <rect x="0" y="0" width="68" height="72" rx="4" fill="#9e9278" stroke="#f8f2e4" stroke-width="1.8"/>
      ${[12, 24, 36, 48, 60].map(sy => `<line x1="4" y1="${sy}" x2="64" y2="${sy}" stroke="#f5eedc" stroke-width="2.2"/>`).join("")}
    </g>

    <g transform="translate(1690, 180)">
      <circle r="130" fill="url(#cfSunAura)"/>
      <rect x="-102" y="-76" width="204" height="128" rx="8" fill="#8f826a" stroke="#fef3c7" stroke-width="2"/>
      <rect x="-90" y="-66" width="180" height="108" rx="6" fill="#dfd5be" stroke="#fde047" stroke-width="2"/>
      ${[-74, -44, -14, 16, 46, 74].map(cx => `
        <rect x="${cx - 6}" y="-28" width="12" height="62" rx="2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      `).join("")}
      <polygon points="-96,-28 0,-88 96,-28" fill="url(#cfCapitolRoof)" stroke="#fffbeb" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="-70,-34 0,-74 70,-34" fill="#78350f" stroke="#fde047" stroke-width="1.5"/>
      <circle cx="0" cy="-50" r="9" fill="#fef08a"/>
    </g>

    <g>${treesSvg}</g>
  </svg>`;
}

function buildHyperboreaTerrainSvg() {
  const seaIceFloes = [
    [165, 680, 1.05], [210, 1045, 0.95], [630, 245, 1.18], [790, 345, 0.9],
    [875, 485, 1.05], [760, 560, 0.85], [645, 995, 1.15], [820, 1085, 0.92],
    [1020, 1110, 1.0], [1690, 990, 1.12], [1835, 845, 0.94], [1870, 245, 1.05],
    [960, 170, 0.9]
  ];
  const floesSvg = seaIceFloes.map(([x, y, s]) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <polygon points="-26,4 -11,-11 16,-8 28,2 14,13 -16,11" fill="#0d2546" stroke="#7dd3fc" stroke-opacity="0.44" stroke-width="1.2"/>
      <polygon points="-18,2 -7,-7 12,-5 19,2 9,8 -11,7" fill="#bae6fd" opacity="0.24"/>
    </g>
  `).join("");

  const obelisks = [
    [1070, 875, 0.95, -6], [1185, 862, 1.08, 4], [1285, 815, 1.0, -4],
    [1255, 1015, 1.04, 5], [1455, 915, 1.02, -5], [1345, 760, 0.92, 3]
  ];
  const obelisksSvg = obelisks.map(([ox, oy, sc, rot]) => `
    <g transform="translate(${ox},${oy}) scale(${sc}) rotate(${rot})">
      <ellipse cx="3" cy="18" rx="14" ry="6" fill="#020918" opacity="0.58"/>
      <polygon points="0,-34 9,-22 11,16 -11,16 -9,-22" fill="#172c4a" stroke="#7dd3fc" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="0,-34 9,-22 2,16 -3,16 -2,-22" fill="#294870" opacity="0.8"/>
      <polygon points="0,-34 7,-23 -5,-21" fill="#f0f9ff" opacity="0.92"/>
      <path d="M -2 -14 L 3 -10 L -2 -5 M 0 -2 V 9 M -3 4 L 3 4" fill="none" stroke="#22d3ee" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  `).join("");

  const serpentineColumns = [
    [1485, 695, 1.0], [1625, 595, 0.94], [1425, 558, 0.96], [1262, 468, 1.02],
    [1465, 382, 0.95], [1595, 290, 1.0], [1355, 232, 0.95]
  ];
  const columnsSvg = serpentineColumns.map(([cx, cy, sc]) => `
    <g transform="translate(${cx},${cy}) scale(${sc})">
      <ellipse cx="4" cy="14" rx="11" ry="4.5" fill="#030a1a" opacity="0.55"/>
      <rect x="-7" y="9" width="14" height="5" rx="1" fill="#47668a" stroke="#bae6fd" stroke-width="0.9"/>
      <rect x="-5.5" y="-14" width="11" height="23" rx="1" fill="#cbd5e1" stroke="#47668a" stroke-width="1"/>
      <line x1="-2" y1="-12" x2="-2" y2="8" stroke="#64748b" stroke-width="0.9"/>
      <line x1="2" y1="-12" x2="2" y2="8" stroke="#64748b" stroke-width="0.9"/>
      <path d="M -8 -14 Q 0 -21 8 -14 L 7 -11 H -7 Z" fill="#f8fafc" stroke="#7dd3fc" stroke-width="0.9"/>
    </g>
  `).join("");

  const braziers = [
    [1515, 610], [1285, 535], [1390, 465], [1480, 275], [1275, 268]
  ];
  const braziersSvg = braziers.map(([bx, by]) => `
    <g transform="translate(${bx},${by})">
      <ellipse cx="0" cy="10" rx="11" ry="4.5" fill="#020918" opacity="0.55"/>
      <path d="M -7 9 L -4 1 M 7 9 L 4 1 M 0 10 V 1" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M -10 -3 H 10 L 6 4 H -6 Z" fill="#1e3a5f" stroke="#94a3b8" stroke-width="1.2"/>
      <polygon points="0,-16 6,-4 0,-1 -6,-4" fill="#67e8f9" stroke="#ffffff" stroke-width="0.9"/>
      <polygon points="0,-12 3,-4 0,-2 -3,-4" fill="#ffffff" opacity="0.88"/>
    </g>
  `).join("");

  const alpinePines = [
    [290, 415, 1.0], [332, 448, 0.88], [528, 435, 0.94], [548, 545, 0.86],
    [955, 825, 0.96], [1035, 965, 0.92], [1165, 1030, 1.02], [1475, 815, 0.95],
    [1650, 725, 1.0], [1685, 675, 0.88], [1220, 565, 0.92], [1125, 365, 0.96],
    [1610, 425, 0.92], [1045, 295, 0.9], [315, 915, 0.92]
  ];
  const pinesSvg = alpinePines.map(([px, py, sc]) => `
    <g transform="translate(${px},${py}) scale(${sc})">
      <ellipse cx="4" cy="11" rx="10" ry="4.5" fill="#020918" opacity="0.5"/>
      <rect x="-1.8" y="4" width="3.6" height="7" fill="#1e293b"/>
      <polygon points="0,-22 11,4 -11,4" fill="#163252" stroke="#7dd3fc" stroke-width="0.85" stroke-linejoin="round"/>
      <polygon points="0,-22 7,-6 -7,-6" fill="#dbeafe" opacity="0.9"/>
    </g>
  `).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1250" width="2000" height="1250">
    <defs>
      <radialGradient id="hbSeaBg" cx="50%" cy="46%" r="72%">
        <stop offset="0%" stop-color="#0a2444"/>
        <stop offset="52%" stop-color="#051329"/>
        <stop offset="100%" stop-color="#020612"/>
      </radialGradient>
      <linearGradient id="hbAuroraWaveA" x1="0" y1="0" x2="1" y2="0.25">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0"/>
        <stop offset="22%" stop-color="#2dd4bf" stop-opacity="0.24"/>
        <stop offset="52%" stop-color="#38bdf8" stop-opacity="0.2"/>
        <stop offset="78%" stop-color="#a855f7" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#c084fc" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="hbAuroraWaveB" x1="1" y1="0" x2="0" y2="0.35">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0"/>
        <stop offset="30%" stop-color="#818cf8" stop-opacity="0.18"/>
        <stop offset="62%" stop-color="#22d3ee" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#34d399" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="hbAbyssGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="hbCliffDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#324c70"/>
        <stop offset="48%" stop-color="#162640"/>
        <stop offset="100%" stop-color="#060d1c"/>
      </linearGradient>
      <linearGradient id="hbSnowBright" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="50%" stop-color="#bae6fd"/>
        <stop offset="100%" stop-color="#5d84b0"/>
      </linearGradient>
      <linearGradient id="hbSnowMid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#dbeafe"/>
        <stop offset="54%" stop-color="#8bb8e2"/>
        <stop offset="100%" stop-color="#3e618c"/>
      </linearGradient>
      <linearGradient id="hbShadowSlope" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3b5b84"/>
        <stop offset="100%" stop-color="#152642"/>
      </linearGradient>
      <linearGradient id="hbIceCrystal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="42%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
      <linearGradient id="hbWaterfallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="#67e8f9"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.35"/>
      </linearGradient>
      <radialGradient id="hbKhioneCavernGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#a855f7" stop-opacity="0.62"/>
        <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="hbAltarGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0.54"/>
        <stop offset="60%" stop-color="#22d3ee" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#020617" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="hbSpireAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.52"/>
        <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="2000" height="1250" fill="url(#hbSeaBg)"/>
    <g>
      <path d="M -80 140 C 260 15, 620 225, 1020 95 C 1380 -20, 1720 155, 2080 55 L 2080 235 C 1710 315, 1360 145, 995 255 C 610 375, 255 180, -80 285 Z" fill="url(#hbAuroraWaveA)" opacity="0.82"/>
      <path d="M -40 45 C 340 165, 760 -15, 1185 115 C 1545 225, 1815 80, 2060 145 L 2060 280 C 1785 225, 1500 355, 1140 245 C 745 125, 345 275, -40 160 Z" fill="url(#hbAuroraWaveB)" opacity="0.76"/>
      <path d="M 140 0 C 520 95, 940 25, 1380 130 C 1660 195, 1860 110, 2040 40 L 2040 140 C 1810 210, 1590 265, 1310 195 C 905 95, 515 170, 140 75 Z" fill="url(#hbAuroraWaveA)" opacity="0.58"/>
    </g>

    <g transform="translate(185, 1110)" opacity="0.22">
      <circle r="60" fill="none" stroke="#7dd3fc" stroke-width="1.2" stroke-dasharray="4 4"/>
      <polygon points="0,-56 8,-8 56,0 8,8 0,56 -8,8 -56,0 -8,-8" fill="#bae6fd" opacity="0.5"/>
    </g>

    ${floesSvg}

    <ellipse cx="410" cy="410" rx="285" ry="265" fill="url(#hbAbyssGlow)"/>
    <ellipse cx="785" cy="790" rx="280" ry="200" fill="url(#hbAbyssGlow)"/>
    <ellipse cx="1370" cy="595" rx="465" ry="470" fill="url(#hbAbyssGlow)"/>

    <g>
      <polygon points="182,228 338,158 518,225 562,338 498,424 612,512 528,632 368,608 282,494 338,396 196,342" fill="url(#hbCliffDark)"/>
      <polygon points="194,210 342,146 508,210 546,315 480,398 594,486 516,594 374,572 296,468 352,374 208,320" fill="url(#hbSnowBright)" stroke="#e0f2fe" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="342,146 508,210 546,315 426,274" fill="url(#hbSnowMid)" opacity="0.72"/>
      <polygon points="480,398 594,486 516,594 434,492" fill="url(#hbShadowSlope)" opacity="0.48"/>
      <path d="M 390 228 L 432 288 L 472 276 M 415 438 L 468 470 L 512 454" fill="none" stroke="#0369a1" stroke-width="3" stroke-linecap="round"/>
      <path d="M 392 226 L 432 286 L 472 274" fill="none" stroke="#e0f2fe" stroke-width="1.1"/>

      <g transform="translate(275, 255) rotate(-26)">
        <polygon points="-68,18 -38,-14 48,-18 76,12 58,34 -46,32" fill="#0c4a6e" opacity="0.58"/>
        <path d="M -62 12 L -40 -4 L 46 -6 L 68 8 L 44 22 L -42 22 Z" fill="#3b2214" stroke="#d4a24a" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="-62,12 -82,6 -60,2" fill="#eab308" stroke="#fef08a" stroke-width="1.1"/>
        <path d="M -22 20 L -34 38 M -4 21 L -12 40 M 14 20 L 8 38 M 30 19 L 28 36" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="6" y1="-34" x2="16" y2="14" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
        <path d="M 6 -30 C 32 -24, 42 -6, 34 6 L 12 2 Z" fill="#991b1b" stroke="#bae6fd" stroke-width="1.4" opacity="0.88"/>
        <polygon points="-34,-18 -14,16 -44,24" fill="url(#hbIceCrystal)" opacity="0.82" stroke="#ffffff" stroke-width="1"/>
        <polygon points="36,-14 60,18 28,24" fill="url(#hbIceCrystal)" opacity="0.72" stroke="#e0f2fe" stroke-width="1"/>
      </g>
    </g>

    <g>
      <path d="M 465 568 L 442 632 L 458 692 L 424 760 L 435 812" fill="none" stroke="#1e1b4b" stroke-width="14" stroke-linecap="round" opacity="0.85"/>
      <path d="M 465 568 L 442 632 L 458 692 L 424 760 L 435 812" fill="none" stroke="#a855f7" stroke-width="3.2" stroke-dasharray="10 8" opacity="0.82"/>
      <polygon points="274,872 342,786 484,798 552,884 514,992 356,1008 264,948" fill="url(#hbCliffDark)"/>
      <polygon points="286,862 348,798 476,808 538,878 504,968 362,982 278,930" fill="#171738" stroke="#c084fc" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="415" cy="895" r="95" fill="url(#hbKhioneCavernGlow)"/>
      <path d="M 342 872 Q 415 796 488 872 L 474 912 H 356 Z" fill="#060414" stroke="#a855f7" stroke-width="2"/>
      <polygon points="366,842 374,864 382,840 398,868 412,834 428,870 444,838 456,862 466,844" fill="#bae6fd" opacity="0.85"/>
      <polygon points="332,916 346,882 358,918" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.2"/>
      <polygon points="476,918 492,876 504,920" fill="#7dd3fc" stroke="#ffffff" stroke-width="1.2"/>
    </g>

    <g>
      <polygon points="546,612 606,574 646,618 612,658 558,648" fill="url(#hbCliffDark)"/>
      <polygon points="552,602 604,568 638,608 608,642 562,634" fill="url(#hbSnowBright)" stroke="#bae6fd" stroke-width="1.6"/>
      <polygon points="602,692 688,628 784,664 794,748 696,784 612,754" fill="url(#hbCliffDark)"/>
      <polygon points="612,680 688,622 774,654 782,728 694,760 622,734" fill="url(#hbSnowBright)" stroke="#e0f2fe" stroke-width="2"/>
      <polygon points="688,622 774,654 782,728 708,696" fill="url(#hbSnowMid)" opacity="0.62"/>
      <polygon points="752,796 812,762 848,804 818,846 762,834" fill="url(#hbCliffDark)"/>
      <polygon points="758,786 810,756 840,794 814,830 768,820" fill="url(#hbSnowMid)" stroke="#bae6fd" stroke-width="1.6"/>
      <polygon points="782,882 886,808 1004,846 1018,954 912,1012 794,966" fill="url(#hbCliffDark)"/>
      <polygon points="794,866 888,802 992,836 1004,926 908,974 806,936" fill="url(#hbSnowBright)" stroke="#e0f2fe" stroke-width="2"/>

      <g stroke-linecap="round" fill="none">
        <path d="M 526 570 Q 560 598 588 594 M 620 626 Q 648 656 668 654" stroke="#94a3b8" stroke-width="2.2"/>
        <path d="M 516 584 Q 550 612 578 608 M 610 640 Q 638 670 658 668" stroke="#94a3b8" stroke-width="2.2"/>
        <path d="M 522 578 L 584 602 M 615 634 L 664 662" stroke="#bae6fd" stroke-width="8" stroke-dasharray="4 5"/>
        <path d="M 738 740 Q 765 772 788 776 M 822 818 Q 848 846 870 848" stroke="#94a3b8" stroke-width="2.2"/>
        <path d="M 728 754 Q 755 786 778 790 M 812 832 Q 838 860 860 862" stroke="#94a3b8" stroke-width="2.2"/>
        <path d="M 734 748 L 784 784 M 818 825 L 866 856" stroke="#bae6fd" stroke-width="8" stroke-dasharray="4 5"/>
      </g>

      <g>
        <polygon points="840,842 854,772 872,838" fill="url(#hbIceCrystal)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="928,832 946,758 966,834" fill="url(#hbIceCrystal)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="956,858 972,806 986,862" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>
        <path d="M 832 938 L 878 952 L 870 1034 L 826 1020 Z" fill="url(#hbWaterfallGrad)"/>
        <path d="M 840 944 V 1022 M 854 948 V 1032 M 866 950 V 1024" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.82"/>
        <ellipse cx="850" cy="1032" rx="34" ry="11" fill="#bae6fd" opacity="0.34"/>
      </g>
    </g>

    <g>
      <polygon points="1014,948 1126,844 1068,694 1148,554 1032,374 1094,186 1218,98 1392,148 1598,176 1712,318 1648,464 1732,626 1648,798 1516,954 1348,1034 1138,1068 1024,1018" fill="url(#hbCliffDark)"/>
      <polygon points="1028,934 1142,836 1358,766 1568,782 1498,926 1344,1004 1142,1032 1044,988" fill="url(#hbSnowMid)" stroke="#bae6fd" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="1062,928 1172,854 1378,796 1492,856 1352,974 1152,1002" fill="url(#hbSnowBright)" opacity="0.82"/>
      <path d="M 1095 966 L 1205 934 L 1315 954 L 1410 895" fill="none" stroke="#0e7490" stroke-width="4" opacity="0.52"/>

      <polygon points="1162,576 1348,442 1588,488 1708,618 1626,766 1428,744 1236,684" fill="url(#hbSnowBright)" stroke="#e0f2fe" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="1348,442 1588,488 1708,618 1482,586" fill="url(#hbShadowSlope)" opacity="0.52"/>
      <polygon points="1162,576 1348,442 1304,598 1236,684" fill="url(#hbSnowMid)" opacity="0.7"/>

      <polygon points="1048,366 1106,184 1218,108 1378,162 1586,188 1686,312 1574,432 1352,412 1172,428" fill="url(#hbSnowBright)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="1218,108 1378,162 1586,188 1686,312 1428,284 1296,216" fill="url(#hbShadowSlope)" opacity="0.46"/>

      <polygon points="1038,256 1098,136 1152,248" fill="#1e3a5f" stroke="#bae6fd" stroke-width="1.3"/>
      <polygon points="1098,136 1126,248 1072,248" fill="#e0f2fe" opacity="0.72"/>
      <polygon points="1312,188 1384,88 1456,196" fill="#1e3a5f" stroke="#bae6fd" stroke-width="1.3"/>
      <polygon points="1384,88 1408,194 1344,190" fill="#f0f9ff" opacity="0.76"/>
      <polygon points="1548,228 1612,126 1678,242" fill="#172c4a" stroke="#7dd3fc" stroke-width="1.2"/>
      <polygon points="1612,126 1632,236 1576,232" fill="#dbeafe" opacity="0.68"/>

      <path d="M 980 916 Q 1030 946 1078 948" fill="none" stroke="#94a3b8" stroke-width="3"/>
      <path d="M 976 928 Q 1026 958 1074 960" fill="none" stroke="#94a3b8" stroke-width="3"/>
      <path d="M 980 922 L 1076 954" fill="none" stroke="#bae6fd" stroke-width="9" stroke-dasharray="5 5"/>

      <g>${obelisksSvg}</g>
      <g>${columnsSvg}${braziersSvg}</g>

      <g transform="translate(1185, 212)">
        <circle r="134" fill="url(#hbSpireAura)"/>
        <polygon points="-84,48 -58,-12 58,-12 84,48 0,68" fill="#102542" stroke="#7dd3fc" stroke-width="2"/>
        ${[-48, -28, -8, 12, 32, 52].map(cx => `
          <rect x="${cx - 4}" y="-6" width="8" height="44" rx="1.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1"/>
        `).join("")}
        <polygon points="-64,32 -42,-58 -22,22" fill="url(#hbIceCrystal)" stroke="#e0f2fe" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="64,32 42,-58 22,22" fill="url(#hbIceCrystal)" stroke="#e0f2fe" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="-32,18 0,-116 32,18 0,36" fill="url(#hbIceCrystal)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="0,-116 32,18 0,36" fill="#0369a1" opacity="0.45"/>
        <line x1="0" y1="-108" x2="0" y2="28" stroke="#ffffff" stroke-width="1.8" opacity="0.88"/>
        <polygon points="0,-46 11,-28 0,-10 -11,-28" fill="#ffffff" stroke="#22d3ee" stroke-width="1.6"/>
      </g>
    </g>

    <g>
      <path d="M 1648 638 Q 1712 612 1776 588" fill="none" stroke="#083344" stroke-width="20" stroke-linecap="round"/>
      <path d="M 1648 638 Q 1712 612 1776 588" fill="none" stroke="url(#hbIceCrystal)" stroke-width="12" stroke-linecap="round"/>
      <path d="M 1652 634 Q 1712 608 1774 584" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="14 8" opacity="0.85"/>
      <polygon points="1742,576 1838,448 1938,538 1916,668 1806,692 1736,634" fill="url(#hbCliffDark)"/>
      <polygon points="1754,568 1838,462 1924,536 1904,642 1812,664 1748,616" fill="#182748" stroke="#a855f7" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="1786,518 1838,462 1898,522 1844,548" fill="#dbeafe" opacity="0.72"/>
      <circle cx="1840" cy="560" r="84" fill="url(#hbAltarGlow)"/>
      <circle cx="1840" cy="560" r="46" fill="none" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.82"/>
      <polygon points="1840,486 1854,524 1840,542 1826,524" fill="#e0f2fe" stroke="#a855f7" stroke-width="1.6"/>
    </g>

    <g>${pinesSvg}</g>
  </svg>`;
}

// Програмне запікання (Raster Caching) статичного ландшафту глави в прихований Canvas / OffscreenCanvas
function getCampaignMapDims(ch = getActiveCampaignChapter()) {
  const meta = getCampaignMeta(ch);
  return {
    w: (meta && meta.mapWidth) ? meta.mapWidth : 2000,
    h: (meta && meta.mapHeight) ? meta.mapHeight : 1250
  };
}

function bakeCampaignTerrain(ch, isLowPower = false) {
  const scale = isLowPower ? 1 : Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
  const cacheKey = `${ch}_${scale.toFixed(2)}`;
  if (_campaignTerrainCache.has(cacheKey)) {
    return Promise.resolve(_campaignTerrainCache.get(cacheKey));
  }
  if (_campaignTerrainPending.has(cacheKey)) {
    return _campaignTerrainPending.get(cacheKey);
  }

  const dims = getCampaignMapDims(ch);
  const meta = getCampaignMeta(ch);
  const p = new Promise((resolve, reject) => {
    const cw = Math.round(dims.w * scale);
    const chH = Math.round(dims.h * scale);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        let off = null;
        let ctx = null;
        if (typeof OffscreenCanvas !== "undefined") {
          off = new OffscreenCanvas(cw, chH);
          ctx = off.getContext("2d", { alpha: false });
        } else {
          off = document.createElement("canvas");
          off.width = cw;
          off.height = chH;
          ctx = off.getContext("2d", { alpha: false });
        }
        if (!ctx) throw new Error("2D context unavailable");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, cw, chH);
        const entry = { canvas: off, cw, ch: chH, scale };
        _campaignTerrainCache.set(cacheKey, entry);
        _campaignTerrainPending.delete(cacheKey);
        resolve(entry);
      } catch (err) {
        _campaignTerrainPending.delete(cacheKey);
        reject(err);
      }
    };
    img.onerror = (err) => {
      _campaignTerrainPending.delete(cacheKey);
      reject(err);
    };
    if (ch === 3 && meta && meta.bgImage) {
      img.src = meta.bgImage + "?v=118";
    } else {
      const svgStr = ch === 2 ? buildHyperboreaTerrainSvg() : buildCrownfallTerrainSvg();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
    }
  });

  _campaignTerrainPending.set(cacheKey, p);
  return p;
}

function mountBakedCampaignTerrain(ch, canvasEl, isLowPower = false) {
  if (!canvasEl) return;
  const seq = ++_campaignBakeSeq;
  const dims = getCampaignMapDims(ch);
  const scale = isLowPower ? 1 : Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
  const cw = Math.round(dims.w * scale);
  const chH = Math.round(dims.h * scale);
  canvasEl.width = cw;
  canvasEl.height = chH;
  const ctx = canvasEl.getContext("2d", { alpha: false });
  if (ctx) {
    // Миттєва базова заливка води до завершення першого запікання (~15мс)
    ctx.fillStyle = ch === 3 ? "#163c3b" : ch === 2 ? "#051329" : "#092735";
    ctx.fillRect(0, 0, cw, chH);
  }
  const cacheKey = `${ch}_${scale.toFixed(2)}`;
  const cached = _campaignTerrainCache.get(cacheKey);
  if (cached && ctx) {
    ctx.drawImage(cached.canvas, 0, 0, cw, chH);
    canvasEl.classList.add("is-baked");
    return;
  }
  bakeCampaignTerrain(ch, isLowPower).then((entry) => {
    if (seq !== _campaignBakeSeq || !canvasEl.isConnected) return;
    const drawCtx = canvasEl.getContext("2d", { alpha: false });
    if (drawCtx && entry && entry.canvas) {
      drawCtx.drawImage(entry.canvas, 0, 0, cw, chH);
      canvasEl.classList.add("is-baked");
    }
  }).catch((err) => {
    console.warn("[DCARD] Terrain raster bake fallback:", err);
  });
}

// ===== ГЛАВА III «БОЛОТО ГІДРИ»: СТАНДАРТНІ ОБСИДІАНОВІ ТА ФІОЛЕТОВІ ШЛЯХИ (10 АРЕН + 2 ГІЛКИ) =====
const SWAMP_CURVE_PATHS = {
  "1-2":  { d: "M 355 795 C 465 620, 495 430, 445 255", runes: [[448, 560], [462, 415]] },
  "2-11": { d: "M 445 255 C 295 315, 200 415, 135 535", runes: [[272, 368]] },
  "2-3":  { d: "M 445 255 C 555 315, 615 385, 660 455", runes: [[568, 348]] },
  "3-4":  { d: "M 660 455 C 725 525, 785 590, 845 650", runes: [[752, 554]] },
  "4-5":  { d: "M 845 650 C 905 745, 955 815, 1035 855", runes: [[934, 768]] },
  "5-6":  { d: "M 1035 855 C 1140 925, 1235 925, 1320 895", runes: [[1182, 906]] },
  "6-7":  { d: "M 1320 895 C 1425 865, 1495 820, 1555 765", runes: [[1448, 838]] },
  "7-8":  { d: "M 1555 765 C 1475 690, 1390 630, 1305 585", runes: [[1430, 668]] },
  "8-12": { d: "M 1305 585 C 1175 510, 1110 380, 1065 260", runes: [[1158, 430]] },
  "8-9":  { d: "M 1305 585 C 1380 485, 1435 405, 1525 355", runes: [[1415, 452]] },
  "9-10": { d: "M 1525 355 C 1585 295, 1620 245, 1655 190", runes: [[1596, 272]] }
};

function buildSwampRoutesSvg(cleared, liteMode = false) {
  const nodes = getCampaignNodes(3);
  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));
  let railsLocked = "";
  let railsActive = "";
  let railsSide = "";
  let rivetsSvg = "";

  nodes.forEach(src => {
    (src.next || []).forEach(dstId => {
      const dst = nodeById[dstId];
      if (!dst) return;
      const key = `${src.id}-${dst.id}`;
      const curve = SWAMP_CURVE_PATHS[key];
      const d = curve
        ? curve.d
        : `M ${src.x} ${src.y} C ${(src.x + dst.x) / 2} ${src.y}, ${(src.x + dst.x) / 2} ${dst.y}, ${dst.x} ${dst.y}`;
      const runes = curve && Array.isArray(curve.runes) ? curve.runes : [];
      const isSide = !!dst.isSide;
      const isOpen = cleared.includes(src.lvl) && isCampaignNodeUnlocked(dst, 3);

      railsLocked += `
        <path d="${d}" fill="none" stroke="#060c14" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
        <path d="${d}" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#334155" stroke-width="5.5" stroke-dasharray="10 8" stroke-linecap="round"/>
      `;

      if (isSide) {
        railsSide += `
          <path d="${d}" fill="none" stroke="${isOpen ? "#581c87" : "#2e1065"}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="${isOpen ? "0.95" : "0.72"}"/>
          <path d="${d}" fill="none" stroke="${isOpen ? "#c084fc" : "#6b21a8"}" stroke-width="${isOpen ? "5.5" : "3.5"}" stroke-linecap="round" stroke-linejoin="round"/>
          ${(isOpen && !liteMode) ? `<path class="cf-rail-flow-side" d="${d}" fill="none" stroke="#f5d0fe" stroke-width="2.5" stroke-dasharray="14 22" stroke-linecap="round"/>` : ""}
        `;
      } else if (isOpen) {
        railsActive += `
          <path d="${d}" fill="none" stroke="#451a03" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${d}" fill="none" stroke="url(#cfSwampGoldRailGrad)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${d}" fill="none" stroke="#fef9c3" stroke-width="3" stroke-linecap="round" opacity="0.82"/>
          ${!liteMode ? `<path class="cf-rail-flow-gold" d="${d}" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-dasharray="16 28" stroke-linecap="round"/>` : ""}
        `;
      }

      runes.forEach(([rx, ry]) => {
        const strokeCol = isSide ? (isOpen ? "#e879f9" : "#7e22ce") : (isOpen ? "#fef08a" : "#64748b");
        const fillCol = isSide ? "#3b0764" : (isOpen ? "#b45309" : "#1e293b");
        rivetsSvg += `
          <g transform="translate(${rx},${ry})">
            <circle r="6.5" fill="#070d16" opacity="0.82"/>
            <circle r="5" fill="${fillCol}" stroke="${strokeCol}" stroke-width="1.6"/>
          </g>
        `;
      });
    });
  });

  return `
    <svg class="cf-routes-svg" viewBox="0 0 2000 1116" width="2000" height="1116" aria-hidden="true">
      <defs>
        <linearGradient id="cfSwampGoldRailGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#d97706"/>
          <stop offset="50%" stop-color="#facc15"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
      </defs>
      <g class="cf-rails-layer">
        ${railsLocked}
        ${railsSide}
        ${railsActive}
        ${rivetsSvg}
      </g>
    </svg>
  `;
}

// Легкий інтерактивний шар маршрутів поверх запеченого фону (тільки лінії шляхів та руни)
function buildCrownfallRoutesSvg(cleared, liteMode = false) {
  const nodeById = Object.fromEntries(CAMPAIGN_CHAPTER_1.map(n => [n.id, n]));
  let railsLocked = "";
  let railsActive = "";
  let railsSide = "";
  let rivetsSvg = "";

  CAMPAIGN_CHAPTER_1.forEach(src => {
    (src.next || []).forEach(dstId => {
      const dst = nodeById[dstId];
      if (!dst) return;
      const key = `${src.id}-${dst.id}`;
      const pts = CROWNFALL_EDGE_WAYPOINTS[key] || [[src.x, src.y], [dst.x, src.y], [dst.x, dst.y]];
      const { d, bends } = buildCrownfallRailPath(pts, 18);
      const isSide = !!dst.isSide;
      const isOpen = cleared.includes(src.lvl) && isCampaignNodeUnlocked(dst);

      railsLocked += `
        <path d="${d}" fill="none" stroke="#060c14" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        <path d="${d}" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#334155" stroke-width="5.5" stroke-dasharray="10 8" stroke-linecap="round"/>
      `;

      if (isSide) {
        railsSide += `
          <path d="${d}" fill="none" stroke="${isOpen ? "#581c87" : "#2e1065"}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="${isOpen ? "0.95" : "0.65"}"/>
          <path d="${d}" fill="none" stroke="${isOpen ? "#c084fc" : "#6b21a8"}" stroke-width="${isOpen ? "5.5" : "3.5"}" stroke-linecap="round" stroke-linejoin="round"/>
          ${(isOpen && !liteMode) ? `<path class="cf-rail-flow-side" d="${d}" fill="none" stroke="#f5d0fe" stroke-width="2.5" stroke-dasharray="14 22" stroke-linecap="round"/>` : ""}
        `;
      } else if (isOpen) {
        railsActive += `
          <path d="${d}" fill="none" stroke="#451a03" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${d}" fill="none" stroke="url(#cfGoldRailGrad)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${d}" fill="none" stroke="#fef9c3" stroke-width="3" stroke-linecap="round" opacity="0.82"/>
          ${!liteMode ? `<path class="cf-rail-flow-gold" d="${d}" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-dasharray="16 28" stroke-linecap="round"/>` : ""}
        `;
      }

      bends.forEach(([bx, by]) => {
        const strokeCol = isSide ? (isOpen ? "#e879f9" : "#7e22ce") : (isOpen ? "#fef08a" : "#64748b");
        const fillCol = isSide ? "#3b0764" : (isOpen ? "#b45309" : "#1e293b");
        rivetsSvg += `
          <g transform="translate(${bx.toFixed(1)},${by.toFixed(1)})">
            <circle r="6.5" fill="#070d16" opacity="0.8"/>
            <circle r="5" fill="${fillCol}" stroke="${strokeCol}" stroke-width="1.6"/>
          </g>
        `;
      });
    });
  });

  return `
    <svg class="cf-routes-svg" viewBox="0 0 2000 1250" width="2000" height="1250" aria-hidden="true">
      <defs>
        <linearGradient id="cfGoldRailGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#d97706"/>
          <stop offset="50%" stop-color="#facc15"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
      </defs>
      <g class="cf-rails-layer">
        ${railsLocked}
        ${railsSide}
        ${railsActive}
        ${rivetsSvg}
      </g>
    </svg>
  `;
}

function buildHyperboreaRoutesSvg(cleared, liteMode = false) {
  const nodes = getCampaignNodes(2);
  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));
  let trailLocked = "";
  let trailActive = "";
  let trailSide = "";
  let runeStonesSvg = "";

  nodes.forEach(src => {
    (src.next || []).forEach(dstId => {
      const dst = nodeById[dstId];
      if (!dst) return;
      const key = `${src.id}-${dst.id}`;
      const curve = HYPERBOREA_CURVE_PATHS[key];
      const d = curve
        ? curve.d
        : `M ${src.x} ${src.y} C ${(src.x + dst.x) / 2} ${src.y}, ${(src.x + dst.x) / 2} ${dst.y}, ${dst.x} ${dst.y}`;
      const runes = curve && Array.isArray(curve.runes) ? curve.runes : [];
      const isSide = !!dst.isSide;
      const isOpen = cleared.includes(src.lvl) && isCampaignNodeUnlocked(dst, 2);

      trailLocked += `
        <path d="${d}" fill="none" stroke="#020816" stroke-width="17" stroke-linecap="round" opacity="0.82"/>
        <path d="${d}" fill="none" stroke="#102542" stroke-width="11" stroke-dasharray="15 8" stroke-linecap="butt" opacity="0.92"/>
        <path d="${d}" fill="none" stroke="#284b73" stroke-width="4.5" stroke-dasharray="9 11" stroke-linecap="round" opacity="0.72"/>
      `;

      if (isSide) {
        trailSide += `
          <path d="${d}" fill="none" stroke="${isOpen ? "#4c1d95" : "#1f1147"}" stroke-width="12" stroke-dasharray="12 9" stroke-linecap="round" opacity="${isOpen ? "0.94" : "0.72"}"/>
          <path d="${d}" fill="none" stroke="${isOpen ? "#c084fc" : "#6d28d9"}" stroke-width="${isOpen ? "5.2" : "3.4"}" stroke-dasharray="10 10" stroke-linecap="round"/>
          ${(isOpen && !liteMode) ? `<path class="cf-rail-flow-side" d="${d}" fill="none" stroke="#a5f3fc" stroke-width="2.4" stroke-dasharray="8 20" stroke-linecap="round"/>` : ""}
        `;
      } else if (isOpen) {
        trailActive += `
          <path d="${d}" fill="none" stroke="#083344" stroke-width="15" stroke-linecap="round" opacity="0.9"/>
          <path d="${d}" fill="none" stroke="url(#hbRunicTrailGrad)" stroke-width="10" stroke-dasharray="16 9" stroke-linecap="butt"/>
          <path d="${d}" fill="none" stroke="#a5f3fc" stroke-width="3.2" stroke-dasharray="11 14" stroke-linecap="round" opacity="0.9"/>
          ${!liteMode ? `<path class="cf-rail-flow-gold" d="${d}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-dasharray="10 26" stroke-linecap="round"/>` : ""}
        `;
      }

      runes.forEach(([rx, ry]) => {
        const strokeCol = isSide ? (isOpen ? "#e879f9" : "#6d28d9") : (isOpen ? "#a5f3fc" : "#335882");
        const fillCol = isSide ? "#2e1065" : (isOpen ? "#0e7490" : "#0b1a30");
        runeStonesSvg += `
          <g transform="translate(${rx},${ry})">
            <polygon points="0,-8 7,0 0,8 -7,0" fill="#020816" opacity="0.82"/>
            <polygon points="0,-6 5.2,0 0,6 -5.2,0" fill="${fillCol}" stroke="${strokeCol}" stroke-width="1.4"/>
            ${isOpen ? `<circle r="1.8" fill="#ffffff" opacity="0.92"/>` : ""}
          </g>
        `;
      });
    });
  });

  return `
    <svg class="cf-routes-svg" viewBox="0 0 2000 1250" width="2000" height="1250" aria-hidden="true">
      <defs>
        <linearGradient id="hbRunicTrailGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#06b6d4"/>
          <stop offset="50%" stop-color="#67e8f9"/>
          <stop offset="100%" stop-color="#bae6fd"/>
        </linearGradient>
      </defs>
      <g class="cf-rails-layer">
        ${trailLocked}
        ${trailSide}
        ${trailActive}
        ${runeStonesSvg}
      </g>
    </svg>
  `;
}

function buildChapterRegionLabelsHtml(ch) {
  const labels = ch === 3
    ? [
        { x: 380,  y: 995,  text: "ПРИЧАЛ МОРОКУ",       cls: "is-gold" },
        { x: 430,  y: 120,  text: "ЗАРОСЛІ РУЇНИ",       cls: "is-gold" },
        { x: 145,  y: 415,  text: "ВІВТАР МІАЗМІВ",      cls: "is-side" },
        { x: 1065, y: 86,   text: "ВОДОСПАД ІХОРУ",      cls: "is-side" },
        { x: 1525, y: 78,   text: "ХРАМ ГІДРОПОЛІСА",    cls: "is-boss-gold" }
      ]
    : ch === 2
    ? [
        { x: 362,  y: 168,  text: "КРИЖАНИЙ РОЗЛОМ",       cls: "is-frost" },
        { x: 415,  y: 996,  text: "ПЕЧЕРА ХІОНИ",          cls: "is-side" },
        { x: 765,  y: 995,  text: "ЛЬОДОВІ ПРОТОКИ",       cls: "is-frost" },
        { x: 1265, y: 1044, text: "УЩЕЛИНА РУН",           cls: "is-frost" },
        { x: 1602, y: 466,  text: "ГІРСЬКИЙ СЕРПАНТИН",    cls: "is-frost" },
        { x: 1840, y: 686,  text: "ЗАБУТИЙ ВІВТАР БОРЕЯ",  cls: "is-side" },
        { x: 1185, y: 86,   text: "ЦИТАДЕЛЬ БОРЕЯ",        cls: "is-boss-frost" }
      ]
    : [
        { x: 435,  y: 1084, text: "ПІВДЕННА ГАВАНЬ",       cls: "is-gold" },
        { x: 340,  y: 444,  text: "ТАЄМНИЙ ВІВТАР",        cls: "is-side" },
        { x: 1200, y: 566,  text: "РИНКОВА АГОРА",         cls: "is-gold" },
        { x: 1690, y: 775,  text: "ЗБРОЙОВА КУЗНЯ",        cls: "is-forge" },
        { x: 1515, y: 118,  text: "АКРОПОЛЬ КАПІТОЛІЯ",    cls: "is-boss-gold" }
      ];
  return `<div class="cf-region-tags" aria-hidden="true">${labels.map(lb =>
    `<span class="cf-reg-tag ${lb.cls}" style="transform:translate3d(${lb.x}px,${lb.y}px,0) translate(-50%,-50%)">${lb.text}</span>`
  ).join("")}</div>`;
}

function buildBlizzardOverlayHtml(isLowPower = false) {
  const count = isLowPower ? 14 : 38;
  const flakes = Array.from({ length: count }, (_, i) => {
    const depth = i % 3; // 0: far mist, 1: mid wind-streak, 2: near crisp crystal
    const left = ((i * 31) % 120) - 6;
    const sz = depth === 0 ? 2.6 : depth === 1 ? 4.2 : 5.4;
    const dur = (depth === 0 ? 5.8 : depth === 1 ? 3.5 : 2.5) + (i % 4) * 0.42;
    const del = -((i * 0.43) % dur);
    return `<span class="cf-blizz-flake d${depth}" style="left:${left}%;--sz:${sz}px;--dur:${dur.toFixed(2)}s;--del:${del.toFixed(2)}s"></span>`;
  }).join("");
  return `<div class="cf-blizzard-layer" aria-hidden="true">${flakes}</div><div class="cf-frost-vignette" aria-hidden="true"></div>`;
}

function renderCampaignMap(isChapterSwitch = false) {
  const ov = $("campaign-ov");
  if (!ov) return;
  stopCampaignCam();

  const ch = getActiveCampaignChapter();
  const meta = getCampaignMeta(ch);
  const nodes = getCampaignNodes(ch);
  const st = getCampaignState(ch);
  const dims = getCampaignMapDims(ch);

  const isLowPower = (typeof SETTINGS !== "undefined" && (!SETTINGS.mapAnim || SETTINGS.preset === "low" || SETTINGS.gfx === "perf")) || window.matchMedia?.("(max-width: 767px)").matches;
  ov.classList.toggle("cf-lite-mode", !!isLowPower);
  ov.classList.toggle("cf-chapter-2", ch === 2);
  ov.classList.toggle("cf-chapter-3", ch === 3);

  const cleared = st.cleared || [];
  const starsMap = st.stars || {};
  const rewardsEarned = st.rewards || [];
  const chestsClaimed = st.chestsClaimed || [];
  const totalStars = Object.values(starsMap).reduce((s, v) => s + (Number(v) || 0), 0);
  const maxStars = nodes.length * 3;
  const mainTotal = 10;
  const mainClearedCount = nodes.filter(n => !n.isSide && cleared.includes(n.lvl)).length;
  const mainPct = Math.round((mainClearedCount / mainTotal) * 100);
  const starPct = Math.round((totalStars / maxStars) * 100);
  const ch1Done = isChapter1BossCleared();
  const ch2Done = isChapter2BossCleared();

  const heroNode = getHeroHomeNode(ch);
  const heroAvSvg = AV_SVG[PROFILE.crest || 0] || AV_SVG[0];

  const nodesHtml = nodes.map(n => {
    const isDone = cleared.includes(n.lvl);
    const unlocked = isCampaignNodeUnlocked(n, ch);
    const isMajor = !!(n.isBoss || n.isSide);
    const stCount = starsMap[n.lvl] || (isDone ? 3 : 0);
    const rewardClaimed = rewardsEarned.includes(n.rewardId);
    const stateCls = isDone ? "is-done" : unlocked ? "is-current" : "is-locked";
    const starsHtml = isDone
      ? `<div class="cf-nd-stars">${[1, 2, 3].map(idx => `<span class="${idx <= stCount ? "lit" : ""}">${UI_IC.star}</span>`).join("")}</div>`
      : "";

    const chestHtml = isMajor
      ? `<span class="cf-map-chest ${rewardClaimed ? "claimed" : unlocked ? "ready" : "locked"}" title="${n.rewardLabel}">${rewardClaimed ? UI_IC.check : UI_IC.chest}</span>`
      : "";

    const innerGlyph = !unlocked
      ? `<span class="cf-nd-lock">${UI_IC.lock}</span>`
      : n.lvl === 10
      ? `<span class="cf-nd-glyph">${UI_IC.crown}</span>`
      : n.isBoss
      ? `<span class="cf-nd-glyph">${UI_IC.shield}</span>`
      : n.isSide
      ? `<span class="cf-nd-glyph">${UI_IC.diamond}</span>`
      : isDone
      ? `<span class="cf-nd-check">${UI_IC.check}</span>`
      : `<span class="cf-nd-num">${n.numLabel}</span>`;

    return `
      <button type="button"
        class="cf-ow-node ${isMajor ? "is-citadel" : "is-diamond"} ${stateCls} ${n.isBoss ? "is-boss" : ""} ${n.isSide ? "is-side" : ""} ${ch === 2 ? "is-frost-node" : ""}"
        data-cfnode="${n.lvl}"
        style="left:${n.x}px; top:${n.y}px;"
        title="${n.title} — ${n.boss}">
        ${starsHtml}
        ${!isLowPower ? `<span class="cf-nd-halo" aria-hidden="true"></span>` : ""}
        <div class="cf-nd-frame">
          <div class="cf-nd-inner">${innerGlyph}</div>
        </div>
        ${chestHtml}
        <div class="cf-nd-label">
          ${n.isBoss ? `<span class="cf-nd-crown-mini">${UI_IC.crown}</span>` : ""}
          <span>${n.boss}</span>
        </div>
      </button>
    `;
  }).join("");

  const trophiesHtml = nodes.map(n => {
    const owned = rewardsEarned.includes(n.rewardId);
    const unlocked = isCampaignNodeUnlocked(n, ch);
    return `
      <button type="button"
        class="cf-trophy-item ${owned ? "is-owned" : unlocked ? "is-avail" : "is-locked"} ${n.isSide ? "is-side" : ""}"
        data-cfnode="${n.lvl}"
        title="${n.rewardLabel} (${n.isSide ? "Таємний рівень" : `Рівень ${n.lvl}`}: ${n.title})">
        <div class="cf-tr-vis">${getRewardMiniVisual(n)}</div>
        <span class="cf-tr-tag">${owned ? UI_IC.check : n.numLabel}</span>
      </button>
    `;
  }).join("");

  const moteCount = isLowPower ? 6 : 16;
  const motesHtml = Array.from({ length: moteCount }, (_, idx) => {
    const mx = 140 + ((idx * 251) % (dims.w - 280));
    const my = 90 + ((idx * 173) % (dims.h - 180));
    const msz = 4 + (idx % 2) * 2.5;
    const dur = (6 + (idx % 3) * 1.8).toFixed(1);
    const del = (-(idx * 0.8) % 7).toFixed(2);
    const dx = ch === 2 ? -(28 + (idx % 3) * 14) : ((idx % 2 ? 1 : -1) * (18 + (idx % 3) * 10));
    const dy = ch === 2 ? (24 + (idx % 3) * 14) : -(22 + (idx % 3) * 14);
    return `<span class="cf-mote ${ch === 2 ? "is-frost-mote" : ""}" style="left:${mx}px;top:${my}px;width:${msz}px;height:${msz}px;--dur:${dur}s;--del:${del}s;--dx:${dx}px;--dy:${dy}px"></span>`;
  }).join("");

  const terrainLayerHtml = (ch === 3 && meta && meta.bgImage)
    ? `<img class="cf-terrain-img" src="${meta.bgImage}?v=118" width="${dims.w}" height="${dims.h}" alt="" decoding="sync" fetchpriority="high" draggable="false">`
    : `<canvas class="cf-terrain-canvas" id="cf-terrain-canvas" width="${dims.w}" height="${dims.h}" style="width:${dims.w}px;height:${dims.h}px;" aria-hidden="true"></canvas>`;

  const routesLayerHtml = ch === 3
    ? buildSwampRoutesSvg(cleared, !!isLowPower)
    : ch === 2
    ? buildHyperboreaRoutesSvg(cleared, !!isLowPower)
    : buildCrownfallRoutesSvg(cleared, !!isLowPower);
  const regionLabelsHtml = buildChapterRegionLabelsHtml(ch);

  const anyChestReady = (meta.chests || []).some(c => totalStars >= c.req && !chestsClaimed.includes(c.id));

  const sidebarChestsHtml = (meta.chests || []).map(c => {
    const ready = totalStars >= c.req;
    const claimed = chestsClaimed.includes(c.id);
    const canClaim = ready && !claimed;
    const ico = UI_IC[c.icon] || UI_IC.chest;
    return `
      <button type="button" class="cf-ms-row ${ready ? "ready" : ""} ${claimed ? "claimed" : ""} ${canClaim ? "can-claim" : ""}" data-side-chest="${c.id}" ${!canClaim ? "disabled" : ""} title="${c.title}: ${c.sub}">
        <span class="cf-ms-ico">${ico}</span>
        <div class="cf-ms-info"><b>${c.title}</b><small>${c.sub}</small></div>
        <span class="cf-ms-req">${claimed ? UI_IC.check : canClaim ? "ЗАБРАТИ" : `${c.req}${UI_IC.star}`}</span>
      </button>
    `;
  }).join("");

  const livePillText = ch === 3
    ? (ch2Done ? "АКТИВНА" : "ГЛАВА III")
    : ch === 2
    ? (ch1Done ? "АКТИВНА" : "ТЕСТ · II")
    : "АКТИВНА";

  const hintBarText = ch === 3
    ? "Токсичні випари (частіше випадають карти ефектів) · Клікни на вузол · Коліщатко / 2 пальці — зум"
    : ch === 2
    ? "Вічні мерзлоти (−25% хілу) · Клікни на вузол · Коліщатко / 2 пальці — зум"
    : "Клікни на вузол · Коліщатко / 2 пальці — зум · Перетягуй архіпелаг";

  ov.innerHTML = `
    <div class="cf-ow-root ${ch === 2 ? "is-chapter-2" : ""} ${ch === 3 ? "is-chapter-3" : ""} ${isChapterSwitch ? "is-chapter-enter" : ""}">
      <aside class="cf-act-banner ${ch === 2 ? "is-frost-banner" : ""}">
        <div class="cf-ab-top-row">
          <button type="button" class="cf-ab-back" id="btn-cf-close">${UI_IC.back} МЕНЮ</button>
          <span class="cf-ab-live-pill ${ch === 2 ? "is-frost-pill" : ""}">${livePillText}</span>
          <button type="button" class="cf-ab-mob-chest ${anyChestReady ? "has-ready" : ""}" id="btn-cf-chests-mob" title="Скрині ${meta.title}">${UI_IC.chest}</button>
        </div>

        <div class="cf-ch-switcher is-3cols" role="tablist" aria-label="Перемикач глав кампанії">
          <button type="button" class="cf-ch-btn ${ch === 1 ? "is-active" : ""}" id="btn-cf-ch1" role="tab" aria-selected="${ch === 1 ? "true" : "false"}">
            <span>Гл. I</span>
          </button>
          <button type="button" class="cf-ch-btn ${ch === 2 ? "is-active is-frost" : ""} ${!ch1Done ? "is-preview-lock" : ""}" id="btn-cf-ch2" role="tab" aria-selected="${ch === 2 ? "true" : "false"}" title="Глава II: Піки Гіпербореї">
            ${!ch1Done ? `<span class="cf-ch-lock-ic">${UI_IC.lock}</span>` : ""}<span>Гл. II</span>
          </button>
          <button type="button" class="cf-ch-btn ${ch === 3 ? "is-active" : ""} ${!ch2Done ? "is-preview-lock" : ""}" id="btn-cf-ch3" role="tab" aria-selected="${ch === 3 ? "true" : "false"}" title="Глава III: Болото Гідри">
            ${!ch2Done ? `<span class="cf-ch-lock-ic">${UI_IC.lock}</span>` : ""}<span>Гл. III</span>
          </button>
        </div>

        <div class="cf-ab-title-block">
          <div class="cf-ab-eyebrow">${meta.eyebrow}</div>
          <h2 class="cf-ab-title">${meta.title}</h2>
        </div>

        <div class="cf-ab-progress">
          <div class="cf-ab-prog-item">
            <div class="cf-ab-prog-lbl"><span>${ch === 2 ? UI_IC.snow : UI_IC.pillar} Арени</span><b>${mainClearedCount}/${mainTotal}</b></div>
            <div class="cf-ab-bar"><i style="width:${mainPct}%"></i></div>
          </div>
          <div class="cf-ab-prog-item">
            <div class="cf-ab-prog-lbl"><span>${UI_IC.star} Зірки</span><b class="gold">${totalStars}/${maxStars}</b></div>
            <div class="cf-ab-bar gold"><i style="width:${starPct}%"></i></div>
          </div>
        </div>

        <div class="cf-ab-milestones">
          <div class="cf-ab-sec-hdr">${ch === 2 ? UI_IC.snow : UI_IC.diamond} СКРИНІ НАГОРОД</div>
          ${sidebarChestsHtml}
        </div>
      </aside>

      <div id="cf-chests-slot"></div>

      <div class="cf-cam-controls" aria-label="Керування камерою">
        <button type="button" class="cf-cam-btn" id="btn-cam-in" title="Наблизити (+)">+</button>
        <button type="button" class="cf-cam-btn" id="btn-cam-out" title="Віддалити (−)">−</button>
        <button type="button" class="cf-cam-btn" id="btn-cam-reset" title="Центрувати на герої">${UI_IC.target}</button>
      </div>

      <div class="cf-viewport" id="cf-viewport">
        <div class="cf-world" id="cf-world" style="width:${dims.w}px; height:${dims.h}px;">
          ${terrainLayerHtml}
          ${routesLayerHtml}
          ${regionLabelsHtml}
          ${!isLowPower ? `<div class="cf-motes-layer" aria-hidden="true">${motesHtml}</div>` : ""}

          <div class="cf-hero-token" id="cf-hero-token" style="transform:translate3d(${heroNode.x}px, ${heroNode.y}px, 0);" aria-hidden="true">
            <div class="cf-ht-bob">
              <div class="cf-ht-aura"></div>
              <div class="cf-ht-crown">${UI_IC.crown}</div>
              <div class="cf-ht-disc">${heroAvSvg}</div>
              <div class="cf-ht-pin"></div>
            </div>
          </div>

          ${nodesHtml}
        </div>
      </div>

      ${ch === 2 && !isLowPower ? buildBlizzardOverlayHtml(!!isLowPower) : ""}

      <div id="cf-zoom-card-slot"></div>

      <div class="cf-trophy-rail ${ch === 2 ? "is-frost-rail" : ""}" id="cf-trophy-rail">
        <div class="cf-tr-hdr">
          <span>ГЛАВА ${meta.roman}</span>
          <b>ТРОФЕЇ (${rewardsEarned.length}/${nodes.length})</b>
        </div>
        <div class="cf-tr-list">${trophiesHtml}</div>
      </div>

      <div class="cf-hint-bar" id="cf-hint-bar">${hintBarText}</div>
    </div>
  `;

  if (ch !== 3) {
    mountBakedCampaignTerrain(ch, $("cf-terrain-canvas"), !!isLowPower);
  }
  initCampaignCameraAndEvents();
  if (window._cfZoomedLvl) {
    selectCampaignNode(window._cfZoomedLvl, false);
  }
}

function initCampaignCameraAndEvents() {
  const closeBtn = $("btn-cf-close");
  if (closeBtn) closeBtn.onclick = closeCampaignMap;

  const ch1Btn = $("btn-cf-ch1");
  if (ch1Btn) {
    ch1Btn.onclick = (ev) => {
      ev.stopPropagation();
      switchCampaignChapter(1);
    };
  }
  const ch2Btn = $("btn-cf-ch2");
  if (ch2Btn) {
    ch2Btn.onclick = (ev) => {
      ev.stopPropagation();
      switchCampaignChapter(2);
    };
  }
  const ch3Btn = $("btn-cf-ch3");
  if (ch3Btn) {
    ch3Btn.onclick = (ev) => {
      ev.stopPropagation();
      switchCampaignChapter(3);
    };
  }

  document.querySelectorAll("[data-side-chest]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const cid = btn.getAttribute("data-side-chest");
      claimCampaignChest(cid, getActiveCampaignChapter());
    };
  });

  const chestsMobBtn = $("btn-cf-chests-mob");
  if (chestsMobBtn) {
    chestsMobBtn.onclick = (ev) => {
      ev.stopPropagation();
      window._cfShowChests = !window._cfShowChests;
      snd("throw");
      updateCampaignChestsUI();
    };
  }

  document.querySelectorAll(".cf-trophy-item[data-cfnode]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lvl = parseInt(btn.getAttribute("data-cfnode"), 10) || 1;
      selectCampaignNode(lvl, false);
    };
  });

  const vp = $("cf-viewport");
  const world = $("cf-world");
  if (!vp || !world) return;

  const activeCh = getActiveCampaignChapter();
  const dims = getCampaignMapDims(activeCh);
  const MAP_W = dims.w, MAP_H = dims.h;
  const vw = () => vp.clientWidth || window.innerWidth;
  const vh = () => vp.clientHeight || window.innerHeight;
  const minScale = () => Math.max(0.42, Math.min(vw() / MAP_W, vh() / MAP_H) * 0.90);
  const overviewScale = () => Math.max(minScale(), Math.min(0.95, Math.max(vw() / MAP_W, vh() / MAP_H) * 0.86));
  const MAX_SCALE = 2.05;

  const clampTarget = (tx, ty, sc) => {
    const w = vw(), h = vh();
    const scaledW = MAP_W * sc;
    const scaledH = MAP_H * sc;
    const isDesktop = w >= 840;
    const padLeft = isDesktop ? 310 : Math.min(110, w * 0.18);
    const padRight = isDesktop ? 400 : Math.min(110, w * 0.18);
    const padTop = isDesktop ? 76 : 120;
    const padBottom = isDesktop ? 140 : 210;
    let cx, cy;
    if (scaledW <= w - (isDesktop ? 270 : 0)) {
      cx = isDesktop ? 266 + (w - 266 - scaledW) / 2 : (w - scaledW) / 2;
    } else {
      cx = Math.max(w - scaledW - padRight, Math.min(padLeft, tx));
    }
    if (scaledH <= h) {
      cy = (h - scaledH) / 2;
    } else {
      cy = Math.max(h - scaledH - padBottom, Math.min(padTop, ty));
    }
    return { x: cx, y: cy };
  };

  const focusNode = getHeroHomeNode();
  const initSc = overviewScale();
  const isDeskInit = vw() >= 840;
  const initAnchorX = isDeskInit ? (vw() + 240) * 0.5 : vw() * 0.5;
  const initAnchorY = vh() * 0.52;
  const initPos = clampTarget(initAnchorX - focusNode.x * initSc, initAnchorY - focusNode.y * initSc, initSc);

  const ovEl = $("campaign-ov");
  let isInteracting = false;
  let interactOffTimer = 0;
  const setMapInteracting = (active) => {
    if (active) {
      if (interactOffTimer) {
        clearTimeout(interactOffTimer);
        interactOffTimer = 0;
      }
      if (!isInteracting) {
        isInteracting = true;
        if (ovEl) ovEl.classList.add("cf-interacting");
      }
    } else if (isInteracting && !interactOffTimer) {
      interactOffTimer = setTimeout(() => {
        interactOffTimer = 0;
        if (!cam.isDragging && !cam.isPinching && !dirty) {
          isInteracting = false;
          if (ovEl) ovEl.classList.remove("cf-interacting");
        }
      }, 140);
    }
  };

  let dirty = true;
  let lastAppliedStr = "";
  const applyWorldTransform = () => {
    const str = `translate3d(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px, 0) scale(${cam.scale.toFixed(3)})`;
    if (str !== lastAppliedStr) {
      lastAppliedStr = str;
      world.style.transform = str;
    }
  };

  const cam = {
    x: initPos.x, y: initPos.y, scale: initSc * 0.92,
    tx: initPos.x, ty: initPos.y, tscale: initSc,
    vx: 0, vy: 0,
    isDragging: false,
    isPinching: false,
    raf: 0,
    vw, vh, overviewScale,
    flyTo(wx, wy, sc, anchorX, anchorY) {
      const clampedSc = Math.max(minScale(), Math.min(MAX_SCALE, sc));
      const ax = anchorX !== undefined ? anchorX : vw() * 0.5;
      const ay = anchorY !== undefined ? anchorY : vh() * 0.5;
      const clamped = clampTarget(ax - wx * clampedSc, ay - wy * clampedSc, clampedSc);
      cam.vx = 0; cam.vy = 0;
      cam.tscale = clampedSc;
      cam.tx = clamped.x;
      cam.ty = clamped.y;
      dirty = true;
      setMapInteracting(true);
    },
    zoomAt(screenX, screenY, factor) {
      const nextSc = Math.max(minScale(), Math.min(MAX_SCALE, cam.tscale * factor));
      const ratio = nextSc / cam.tscale;
      const rawTx = screenX - (screenX - cam.tx) * ratio;
      const rawTy = screenY - (screenY - cam.ty) * ratio;
      const clamped = clampTarget(rawTx, rawTy, nextSc);
      cam.vx = 0; cam.vy = 0;
      cam.tscale = nextSc;
      cam.tx = clamped.x;
      cam.ty = clamped.y;
      dirty = true;
      setMapInteracting(true);
    },
    resetView() {
      const n = getHeroHomeNode();
      const isDesk = vw() >= 840;
      const ax = isDesk ? (vw() + 240) * 0.5 : vw() * 0.5;
      cam.flyTo(n.x, n.y, overviewScale(), ax, vh() * 0.5);
    }
  };

  applyWorldTransform();

  let lastTime = performance.now();
  const loopStep = (now, limitedDt) => {
    const dt = typeof limitedDt === "number" ? Math.min(0.05, limitedDt) : Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const hasVel = !cam.isDragging && !cam.isPinching && (Math.abs(cam.vx) > 0.5 || Math.abs(cam.vy) > 0.5);
    if (hasVel) {
      dirty = true;
      cam.tx += cam.vx * dt;
      cam.ty += cam.vy * dt;
      const cl = clampTarget(cam.tx, cam.ty, cam.tscale);
      if (cl.x !== cam.tx) cam.vx *= 0.3;
      if (cl.y !== cam.ty) cam.vy *= 0.3;
      cam.tx = cl.x; cam.ty = cl.y;
      const decay = Math.pow(0.0018, dt);
      cam.vx *= decay;
      cam.vy *= decay;
    }

    const dx = cam.tx - cam.x;
    const dy = cam.ty - cam.y;
    const ds = cam.tscale - cam.scale;

    if (dirty || cam.isDragging || cam.isPinching || Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08 || Math.abs(ds) > 0.0005) {
      const smooth = (cam.isDragging || cam.isPinching) ? 1 - Math.exp(-34 * dt) : 1 - Math.exp(-11 * dt);
      cam.x += dx * smooth;
      cam.y += dy * smooth;
      cam.scale += ds * smooth;
      applyWorldTransform();
      if (!cam.isDragging && !cam.isPinching && !hasVel && Math.abs(cam.tx - cam.x) <= 0.08 && Math.abs(cam.ty - cam.y) <= 0.08 && Math.abs(cam.tscale - cam.scale) <= 0.0005) {
        cam.x = cam.tx;
        cam.y = cam.ty;
        cam.scale = cam.tscale;
        applyWorldTransform();
        dirty = false;
        setMapInteracting(false);
      }
    }
    return true;
  };
  if (window.FrameLimiter) {
    cam.loopHandle = FrameLimiter.loop(loopStep, { matchScoped: false, pauseWhenHidden: true });
  } else {
    const fallbackLoop = (now) => { loopStep(now); cam.raf = requestAnimationFrame(fallbackLoop); };
    cam.raf = requestAnimationFrame(fallbackLoop);
  }

  const pointers = new Map();
  let dragStartX = 0, dragStartY = 0, startTx = 0, startTy = 0;
  let lastMoveX = 0, lastMoveY = 0, lastMoveT = 0;
  let movedDist = 0;
  let pinchDist0 = 0, pinchScale0 = 1, pinchMidWorldX = 0, pinchMidWorldY = 0;
  let lastTapTime = 0, lastTapX = 0, lastTapY = 0;
  let downNodeBtn = null;
  let capturedPid = null;
  let lastNodeActivateAt = 0;

  const activateCampaignNode = (nodeBtn) => {
    if (!nodeBtn) return;
    const now = performance.now();
    if (now - lastNodeActivateAt < 220) return;
    lastNodeActivateAt = now;
    const r = nodeBtn.getBoundingClientRect();
    const burstCols = ["#fde047", "#34d399", "#ffffff", "#fbbf24"];
    campaignSparkBurst(r.left + r.width / 2, r.top + r.height / 2, burstCols);
    const lvl = parseInt(nodeBtn.getAttribute("data-cfnode"), 10) || 1;
    if (window._cfZoomedLvl === lvl) {
      selectCampaignNode(null, true);
    } else {
      selectCampaignNode(lvl, false);
    }
  };

  const getPinchInfo = () => {
    const pts = Array.from(pointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.hypot(dx, dy) || 1,
      mx: (pts[0].x + pts[1].x) / 2,
      my: (pts[0].y + pts[1].y) / 2
    };
  };

  const isOverlayUI = (target) => !!(
    target && target.closest &&
    (target.closest(".cf-duel-card") || target.closest(".cf-chests-pop") || target.closest(".cf-act-banner") || target.closest(".cf-trophy-rail") || target.closest(".cf-cam-controls"))
  );

  const onPointerDown = (e) => {
    if (isOverlayUI(e.target)) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 1) {
      downNodeBtn = e.target && e.target.closest ? e.target.closest(".cf-ow-node[data-cfnode]") : null;
      cam.isDragging = true;
      cam.isPinching = false;
      cam.vx = 0; cam.vy = 0;
      dragStartX = lastMoveX = e.clientX;
      dragStartY = lastMoveY = e.clientY;
      lastMoveT = performance.now();
      startTx = cam.tx;
      startTy = cam.ty;
      movedDist = 0;
      dirty = true;
    } else if (pointers.size === 2) {
      downNodeBtn = null;
      cam.isDragging = false;
      cam.isPinching = true;
      cam.vx = 0; cam.vy = 0;
      const info = getPinchInfo();
      pinchDist0 = info.dist;
      pinchScale0 = cam.tscale;
      pinchMidWorldX = (info.mx - cam.tx) / cam.tscale;
      pinchMidWorldY = (info.my - cam.ty) / cam.tscale;
      dirty = true;
      setMapInteracting(true);
    }
  };

  const onPointerMove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2 && cam.isPinching) {
      setMapInteracting(true);
      const info = getPinchInfo();
      const nextSc = Math.max(minScale(), Math.min(MAX_SCALE, pinchScale0 * (info.dist / pinchDist0)));
      const cl = clampTarget(info.mx - pinchMidWorldX * nextSc, info.my - pinchMidWorldY * nextSc, nextSc);
      cam.tscale = nextSc;
      cam.tx = cl.x;
      cam.ty = cl.y;
      movedDist = 999;
      dirty = true;
    } else if (pointers.size === 1 && cam.isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      movedDist = Math.max(movedDist, Math.hypot(dx, dy));
      if (movedDist > 6 && capturedPid === null) {
        downNodeBtn = null;
        capturedPid = e.pointerId;
        setMapInteracting(true);
        try { vp.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (movedDist <= 6) return;
      setMapInteracting(true);
      const cl = clampTarget(startTx + dx, startTy + dy, cam.tscale);
      cam.tx = cl.x;
      cam.ty = cl.y;
      dirty = true;

      const now = performance.now();
      const dtMs = Math.max(8, now - lastMoveT);
      cam.vx = ((e.clientX - lastMoveX) / dtMs) * 1000;
      cam.vy = ((e.clientY - lastMoveY) / dtMs) * 1000;
      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      lastMoveT = now;
    }
  };

  const onPointerUp = (e) => {
    const wasPinch = cam.isPinching;
    const savedNode = downNodeBtn;
    downNodeBtn = null;
    pointers.delete(e.pointerId);
    if (capturedPid === e.pointerId) {
      capturedPid = null;
      try { vp.releasePointerCapture(e.pointerId); } catch (_) {}
    }

    if (pointers.size < 2) cam.isPinching = false;
    if (pointers.size === 1) {
      const rem = Array.from(pointers.values())[0];
      cam.isDragging = true;
      dragStartX = lastMoveX = rem.x;
      dragStartY = lastMoveY = rem.y;
      startTx = cam.tx;
      startTy = cam.ty;
      dirty = true;
      return;
    }

    cam.isDragging = false;
    if (performance.now() - lastMoveT > 90) { cam.vx = 0; cam.vy = 0; }
    dirty = true;

    if (!wasPinch && movedDist < 10) {
      const hitEl = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const nodeBtn = savedNode
        || (e.target && e.target.closest ? e.target.closest(".cf-ow-node[data-cfnode]") : null)
        || (hitEl && hitEl.closest ? hitEl.closest(".cf-ow-node[data-cfnode]") : null);
      if (nodeBtn) {
        activateCampaignNode(nodeBtn);
        return;
      }

      if (window._cfShowChests) {
        window._cfShowChests = false;
        updateCampaignChestsUI();
        return;
      }
      if (window._cfZoomedLvl) {
        selectCampaignNode(null, true);
        return;
      }

      const now = performance.now();
      if (now - lastTapTime < 300 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 42) {
        const targetFactor = cam.tscale < 1.15 ? 1.55 : (overviewScale() / cam.tscale);
        cam.zoomAt(e.clientX, e.clientY, targetFactor);
        lastTapTime = 0;
      } else {
        lastTapTime = now;
        lastTapX = e.clientX;
        lastTapY = e.clientY;
      }
    }
  };

  const onNodeClickFallback = (e) => {
    if (movedDist >= 10) return;
    const nodeBtn = e.target && e.target.closest ? e.target.closest(".cf-ow-node[data-cfnode]") : null;
    if (nodeBtn) {
      e.stopPropagation();
      activateCampaignNode(nodeBtn);
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
    cam.zoomAt(e.clientX, e.clientY, factor);
  };

  const onResize = () => {
    const cl = clampTarget(cam.tx, cam.ty, Math.max(minScale(), cam.tscale));
    cam.tx = cl.x; cam.ty = cl.y;
    cam.tscale = Math.max(minScale(), cam.tscale);
    dirty = true;
  };

  vp.addEventListener("pointerdown", onPointerDown);
  vp.addEventListener("pointermove", onPointerMove);
  vp.addEventListener("pointerup", onPointerUp);
  vp.addEventListener("pointercancel", onPointerUp);
  vp.addEventListener("click", onNodeClickFallback);
  vp.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("resize", onResize);

  const btnIn = $("btn-cam-in");
  const btnOut = $("btn-cam-out");
  const btnReset = $("btn-cam-reset");
  if (btnIn) btnIn.onclick = (e) => { e.stopPropagation(); cam.zoomAt(vw() / 2, vh() / 2, 1.28); snd("throw"); };
  if (btnOut) btnOut.onclick = (e) => { e.stopPropagation(); cam.zoomAt(vw() / 2, vh() / 2, 1 / 1.28); snd("throw"); };
  if (btnReset) btnReset.onclick = (e) => {
    e.stopPropagation();
    window._cfZoomedLvl = null;
    updateCampaignNodeSelectionUI();
    cam.resetView();
    snd("swap");
  };

  cam.cleanup = () => {
    if (interactOffTimer) {
      clearTimeout(interactOffTimer);
      interactOffTimer = 0;
    }
    if (ovEl) ovEl.classList.remove("cf-interacting");
    vp.removeEventListener("pointerdown", onPointerDown);
    vp.removeEventListener("pointermove", onPointerMove);
    vp.removeEventListener("pointerup", onPointerUp);
    vp.removeEventListener("pointercancel", onPointerUp);
    vp.removeEventListener("click", onNodeClickFallback);
    vp.removeEventListener("wheel", onWheel);
    window.removeEventListener("resize", onResize);
  };
  _pxCam = cam;
}

function openProfileModal() {
  const ov = $("profile-ov");
  if (!ov) return;
  window._profCustomizeOpen = false;
  window._profWardrobeFilter = "owned";
  renderProfileModal();
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  document.body.classList.add("profile-open");
  snd("swap");
}

function closeProfileModal() {
  const ov = $("profile-ov");
  if (!ov) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  document.body.classList.remove("profile-open");
  snd("throw");
  if ($("ov") && $("ov").style.display !== "none") {
    renderBentoHub("");
  }
}

function renderProfileModal() {
  const ov = $("profile-ov");
  if (!ov) return;
  const fav = getFavoriteCard();
  const favName = cardName(fav);
  const favIcon = iconFor(fav);
  const favRarityCol = (R[fav.r] && R[fav.r].c) ? R[fav.r].c : "#fbbf24";
  const winRate = PROFILE.games > 0 ? Math.round((PROFILE.wins / PROFILE.games) * 100) : 0;
  const autoRank = PROFILE.wins >= 15 ? "Чемпіон Олімпу" : PROFILE.wins >= 7 ? "Ветеран Арени" : PROFILE.wins >= 2 ? "Загартований Дуелянт" : "Шукач Слави";
  const rankTitle = PROFILE.activeTitle || autoRank;
  const curLeague = getLeagueForTrophies(PROFILE.trophies || 0);

  const lockTipFor = (lock, name) => {
    if (!lock.locked) return name;
    if (lock.source === "market") {
      return `Заблоковано: відкрий у кейсах або «Вітрині дня» на Ринку`;
    }
    if (lock.source === "campaign" && lock.campNode) {
      const cn = lock.campNode;
      return cn.isSide
        ? `Заблоковано: Таємне випробування «${cn.title}» у «Шляху Арен»`
        : `Заблоковано: пройди рівень ${cn.lvl} («${cn.title}») у «Шляху Арен»`;
    }
    return `Заблоковано: потрібно ${lock.req} кубків на Дорозі Олімпу`;
  };
  const lockDataAttr = (lock) => lock.locked ? `${lock.source}:${lock.req || lock.rarity || ""}` : "";
  const mkt = window.DCARD_MARKET || null;
  const activePb = mkt ? mkt.getProfileBannerById(PROFILE.profileBanner || "default") : null;
  const activeFr = mkt ? mkt.getAvatarFrameById(PROFILE.avatarFrame || "none") : null;
  const activeTitleColor = mkt ? mkt.getTitleColor(PROFILE.activeTitle) : "";
  const curTab = window._profWardrobeTab || "pb";
  const curFilter = window._profWardrobeFilter || "all";
  const isCustomizing = !!window._profCustomizeOpen;
  const passFilter = (locked, rarity) => {
    if (curFilter === "owned") return !locked;
    if (curFilter === "all") return true;
    return rarity === curFilter;
  };

  const brushSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 3.7a2.4 2.4 0 0 1 3.4 3.4l-9.2 9.2-4.2 1 1-4.2 9-9.4z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 20c1.4-2.2 3-3.2 4.8-2.8 1.5.3 2.2 1.7 1.2 3C9 21.4 6.4 21.4 4 20z" fill="currentColor"/></svg>`;

  const avatarBtns = isCustomizing ? AVATARS.map((av, idx) => {
    const lock = getGloryLockInfo("avatar", av.id);
    if (!passFilter(lock.locked, av.rarity || "common")) return "";
    const tip = lockTipFor(lock, av.name);
    const clsSrc = lock.locked ? (lock.source === "campaign" ? " is-camp-lock" : lock.source === "market" ? " cos-mkt-lock" : "") : "";
    const lockTxt = lock.source === "market" ? "Ринок" : lock.source === "campaign" ? (lock.campNode?.isSide ? UI_IC.star : "Р." + lock.req) : lock.req;
    return `
      <button type="button" class="av-pick-btn ${PROFILE.crest === idx ? "act" : ""} ${lock.locked ? "is-locked" + clsSrc : ""}"
              data-crest="${idx}" data-locked="${lockDataAttr(lock)}" title="${tip}">
        ${av.svg}
        ${lock.locked ? `<span class="cos-lock-badge${clsSrc}">${UI_IC.lock} ${lockTxt}</span>` : ""}
      </button>`;
  }).join("") : "";

  const profileBannerBtns = (isCustomizing && mkt) ? mkt.PROFILE_BANNERS.map(pb => {
    const lock = pb.free ? { locked: false } : getGloryLockInfo("profileBanner", pb.id);
    if (!passFilter(lock.locked, pb.rarity || "common")) return "";
    const isAct = (PROFILE.profileBanner || "default") === pb.id;
    const tip = lockTipFor(lock, pb.name);
    const clsSrc = lock.locked && lock.source === "campaign" ? " is-camp-lock" : " cos-mkt-lock";
    const badgeTxt = lock.source === "campaign" ? lock.badge : "Ринок";
    return `
      <button type="button" class="pb-pick-btn ${isAct ? "act" : ""} ${lock.locked ? "is-locked" : ""}"
              data-pbanner="${pb.id}" data-locked="${lockDataAttr(lock)}" title="${tip}">
        <div class="mkt-prev mkt-prev-banner sz-sm ${pb.fxClass || ""}" style="background:${pb.bg};border-color:${pb.border}">
          <span class="mkt-pb-dot"></span>
          <span class="mkt-pb-lines"><i></i><b></b></span>
        </div>
        <span class="pb-pick-lbl">${pb.name}</span>
        ${lock.locked ? `<span class="cos-lock-tag${clsSrc}">${UI_IC.lock} ${badgeTxt}</span>` : ""}
      </button>`;
  }).join("") : "";

  const avatarFrameBtns = (isCustomizing && mkt) ? mkt.AVATAR_FRAMES.map(fr => {
    const lock = fr.free ? { locked: false } : getGloryLockInfo("avatarFrame", fr.id);
    if (!passFilter(lock.locked, fr.rarity || "common")) return "";
    const isAct = (PROFILE.avatarFrame || "none") === fr.id;
    const tip = lockTipFor(lock, fr.name);
    const isCampLock = lock.source === "campaign" || lock.source === "campaign2" || lock.source === "campaign2_chest";
    const badgeTxt = isCampLock ? lock.badge : "Ринок";
    const rawAv = AV_SVG[PROFILE.crest || 0] || AV_SVG[0];
    const safeBtnAv = window.uniquifySvgIds ? window.uniquifySvgIds(rawAv) : rawAv;
    const rawFrSvg = fr.renderSvg();
    const safeFrSvg = (rawFrSvg && window.uniquifySvgIds) ? window.uniquifySvgIds(rawFrSvg) : rawFrSvg;
    return `
      <button type="button" class="fr-pick-btn ${isAct ? "act" : ""} ${lock.locked ? "is-locked" : ""}"
              data-aframe="${fr.id}" data-locked="${lockDataAttr(lock)}" title="${tip}">
        <div class="mkt-prev mkt-prev-frame sz-sm">
          <div class="mkt-pf-inner">${safeBtnAv}</div>
          ${safeFrSvg}
        </div>
        <span class="pb-pick-lbl">${fr.name}</span>
        ${lock.locked ? `<span class="cos-lock-tag ${isCampLock ? "is-camp-lock" : "cos-mkt-lock"}">${UI_IC.lock} ${badgeTxt}</span>` : ""}
      </button>`;
  }).join("") : "";

  const bannerBtns = isCustomizing ? PL_BANNERS.map((bn, idx) => {
    const lock = getGloryLockInfo("banner", bn.id);
    if (!passFilter(lock.locked, bn.rarity || "common")) return "";
    const tip = lockTipFor(lock, bn.name);
    const clsSrc = lock.locked ? (lock.source === "campaign" ? " is-camp-lock" : lock.source === "market" ? " cos-mkt-lock" : "") : "";
    const shMeta = resolveShieldMeta(bn);
    const shStyleCss = resolveShieldStyleAttr(bn, shMeta);
    const shCls = `bn-mini-shield banner-${bn.id}${shStyleCss ? " has-custom-shield" : ""}${shMeta.shape ? " sh-shape-" + shMeta.shape : ""}${shMeta.fxClass ? " " + shMeta.fxClass : ""}`;
    const miniShieldSvg = resolveShieldSvgHtml(bn, `bnPick_${idx}_${++_plaqueMaskSeq}`);
    return `
      <button type="button" class="bn-pick-btn banner-${bn.id} ${(PROFILE.banner || 0) === idx ? "act" : ""} ${lock.locked ? "is-locked" + clsSrc : ""}"
              data-banner="${idx}" data-locked="${lockDataAttr(lock)}" title="${tip}">
        <span class="${shCls}"${shStyleCss ? ` style="${shStyleCss}"` : ""} aria-hidden="true">${miniShieldSvg}</span>
        <span class="bn-lbl">${bn.name}</span>
        ${lock.locked ? `<span class="cos-lock-tag${clsSrc}">${UI_IC.lock} ${lock.badge}</span>` : ""}
      </button>`;
  }).join("") : "";

  const cardBackBtns = isCustomizing ? CARD_BACKS.map(cb => {
    const lock = getGloryLockInfo("cardBack", cb.id);
    if (!passFilter(lock.locked, cb.rarity || "common")) return "";
    const tip = lock.locked ? lockTipFor(lock, cb.name) : `${cb.name} — ${cb.desc}`;
    const clsSrc = lock.locked && lock.source === "market" ? " cos-mkt-lock" : "";
    return `
      <button type="button" class="cb-pick-btn ${(PROFILE.cardBack || "classic") === cb.id ? "act" : ""} ${lock.locked ? "is-locked" : ""}"
              data-cback="${cb.id}" data-locked="${lockDataAttr(lock)}" title="${tip}">
        <span class="cb-mini-card cback-${cb.id}">${backSvg("s", cb.id)}</span>
        <span class="cb-meta">
          <span class="cb-lbl">${cb.name}</span>
          ${lock.locked ? `<span class="cos-lock-tag${clsSrc}">${UI_IC.lock} ${lock.badge}</span>` : `<span class="cb-sub">${(PROFILE.cardBack || "classic") === cb.id ? "Обрано" : "Доступно"}</span>`}
        </span>
      </button>`;
  }).join("") : "";

  const titleBtns = isCustomizing ? [
    { id: "", name: "Авто-ранг", locked: false, source: null, req: 0, badge: "", campNode: null, color: "#cbd5e1", rarity: "common" },
    ...PROFILE_TITLES.map(t => {
      const lock = getGloryLockInfo("title", t.id);
      return { ...t, locked: lock.locked, source: lock.source, req: lock.req, badge: lock.badge, campNode: lock.campNode, rarity: t.rarity || lock.rarity || "common" };
    })
  ].map(t => {
    if (!passFilter(t.locked, t.rarity)) return "";
    const val = t.id ? t.name : "";
    const isAct = (PROFILE.activeTitle || "") === val;
    const tip = lockTipFor(t, t.name);
    const clsSrc = t.locked ? (t.source === "campaign" ? " is-camp-lock" : t.source === "market" ? " cos-mkt-lock" : "") : "";
    return `
      <button type="button" class="ttl-pick-btn ${isAct ? "act" : ""} ${t.locked ? "is-locked" + clsSrc : ""}"
              data-title-val="${val}" data-locked="${lockDataAttr(t)}"
              style="--ttl-c:${t.color}" title="${tip}">
        <span>${t.locked ? `${UI_IC.lock} ` : `${UI_IC.diamond} `}${t.name}</span>
        ${t.locked ? `<small>${t.badge}</small>` : ""}
      </button>`;
  }).join("") : "";

  const curBnObj = PL_BANNERS[PROFILE.banner || 0] || PL_BANNERS[0];
  const curBnId = (curBnObj && curBnObj.id) || "obsidian";
  const curShMeta = resolveShieldMeta(curBnObj);
  const curShStyle = resolveShieldStyleAttr(curBnObj, curShMeta);
  const curShShapeCls = curShMeta && curShMeta.shape ? ` sh-shape-${curShMeta.shape}` : "";
  const curShFxCls = curShMeta && curShMeta.fxClass ? ` ${curShMeta.fxClass}` : "";
  const curProfSeq = ++_plaqueMaskSeq;
  const curShSvg = resolveShieldSvgHtml(curBnObj, `prof_${curProfSeq}`);
  const profHpT = resolveFrameHpTheme(PROFILE.avatarFrame || "none", `prof_${curProfSeq}`);
  const profHpCls = `pl-hp-pill prof-id-hp-pill hp-bar--frame-${profHpT.frameId || "none"}${profHpT.shapeClass ? " " + profHpT.shapeClass : ""}${profHpT.animClass ? " " + profHpT.animClass : ""}`;
  const profHpStyle = profHpT.styleAttr ? ` style="${profHpT.styleAttr}"` : "";
  const profHpDecor = profHpT.decorSvg ? `<span class="pl-hp-decor" aria-hidden="true">${profHpT.decorSvg}</span>` : "";
  const rawActiveFrSvg = (activeFr && activeFr.id !== "none") ? activeFr.renderSvg() : "";
  const safeActiveFrSvg = (rawActiveFrSvg && window.uniquifySvgIds) ? window.uniquifySvgIds(rawActiveFrSvg) : rawActiveFrSvg;
  const rawAvSvg = AV_SVG[PROFILE.crest || 0] || AV_SVG[0];
  const safeAvSvg = window.uniquifySvgIds ? window.uniquifySvgIds(rawAvSvg) : rawAvSvg;
  const nickVal = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
  const hitSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13,2 5,14 11,14 10,22 19,10 13,10" fill="currentColor"/></svg>`;

  const profActionBarHtml = mkt ? `
    <div class="prof-bar-row">
      <div class="prof-tok-row">
        ${mkt.RARITIES.map(r => `
          <span class="prof-tok-chip" style="--rc:${r.color};--rb:${r.bright}" title="${r.name} жетон">
            ${mkt.tokenSvg(r.key, "xs")}<b>${mkt.getTokens()[r.key] || 0}</b>
          </span>
        `).join("")}
      </div>
      <div class="prof-bar-actions">
        <button type="button" class="prof-act-btn is-customize ${isCustomizing ? "is-open" : ""}" id="prof-toggle-customize">
          ${brushSvg}
          <span>${isCustomizing ? "Готово" : "Кастомізувати"}</span>
        </button>
        <button type="button" class="prof-act-btn is-market" id="prof-open-market">
          ${mkt.showcaseIconSvg()}
          <span>Ринок</span>
        </button>
      </div>
    </div>
  ` : "";

  const filterChips = [
    { k: "owned", lbl: "Доступні" },
    { k: "all", lbl: "Усі" },
    { k: "common", lbl: "Звичайні", col: "#4ade80" },
    { k: "rare", lbl: "Рідкісні", col: "#38bdf8" },
    { k: "epic", lbl: "Епічні", col: "#c084fc" },
    { k: "mythic", lbl: "Міфічні", col: "#f87171" },
    { k: "legendary", lbl: "Легендарні", col: "#fde047" }
  ];

  const wardrobeSectionHtml = isCustomizing ? `
    <div class="set-section prof-wardrobe-drawer open" id="prof-wardrobe-drawer">
      <div class="prof-wardrobe-head">
        <div class="set-sec-lbl">${UI_IC.crown} ГАРДЕРОБ</div>
        <button type="button" class="prof-wardrobe-done" id="prof-wardrobe-done">${UI_IC.check} Готово</button>
      </div>
      <div class="prof-wardrobe-tabs" id="prof-wardrobe-tabs">
        <button type="button" class="pw-tab ${curTab === "pb" ? "act" : ""}" data-pwtab="pb">Плашки</button>
        <button type="button" class="pw-tab ${curTab === "av" ? "act" : ""}" data-pwtab="av">Аватари</button>
        <button type="button" class="pw-tab ${curTab === "fr" ? "act" : ""}" data-pwtab="fr">Рамки</button>
        <button type="button" class="pw-tab ${curTab === "bn" ? "act" : ""}" data-pwtab="bn">Щити</button>
        <button type="button" class="pw-tab ${curTab === "cb" ? "act" : ""}" data-pwtab="cb">Сорочки</button>
        <button type="button" class="pw-tab ${curTab === "ttl" ? "act" : ""}" data-pwtab="ttl">Титули</button>
      </div>
      <div class="prof-wardrobe-filters" id="prof-wardrobe-filters">
        ${filterChips.map(fc => `<button type="button" class="pw-flt ${curFilter === fc.k ? "act" : ""}" data-pwflt="${fc.k}" ${fc.col ? `style="--fc:${fc.col}"` : ""}>${fc.lbl}</button>`).join("")}
      </div>

      <div class="pw-pane ${curTab === "pb" ? "act" : ""}" data-pwpane="pb">
        <div class="pb-picker-grid" id="pb-picker-row">${profileBannerBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
      <div class="pw-pane ${curTab === "av" ? "act" : ""}" data-pwpane="av">
        <div class="av-picker-row prof-av-grid" id="av-picker-row">${avatarBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
      <div class="pw-pane ${curTab === "fr" ? "act" : ""}" data-pwpane="fr">
        <div class="fr-picker-grid" id="fr-picker-row">${avatarFrameBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
      <div class="pw-pane ${curTab === "bn" ? "act" : ""}" data-pwpane="bn">
        <div class="bn-picker-row prof-bn-grid" id="bn-picker-row">${bannerBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
      <div class="pw-pane ${curTab === "cb" ? "act" : ""}" data-pwpane="cb">
        <div class="cb-picker-grid" id="cb-picker-row">${cardBackBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
      <div class="pw-pane ${curTab === "ttl" ? "act" : ""}" data-pwpane="ttl">
        <div class="ttl-picker-row" id="ttl-picker-row">${titleBtns || '<div class="pw-empty">Немає предметів за цим фільтром</div>'}</div>
      </div>
    </div>
  ` : "";

  ov.innerHTML = `
    <div class="set-modal prof-modal ${isCustomizing ? "is-customizing" : ""}">
      <div class="set-head prof-head-clean">
        <div class="set-title-wrap">
          <span class="set-ico">${UI_IC.shield}</span>
          <div class="set-title">ПРОФІЛЬ ДУЕЛЯНТА</div>
        </div>
        <button type="button" class="icon-btn" id="prof-close" title="Закрити (Esc)">${UI_IC.close}</button>
      </div>

      <div class="set-body prof-modal-body">
        <div class="prof-id-card ${activePb ? activePb.fxClass : ""}" id="prof-id-card"
             style="--pb-bg:${activePb ? activePb.bg : ""};--pb-border:${activePb ? activePb.border : ""}">
          <div class="prof-id-scrim" aria-hidden="true"></div>
          <div class="prof-id-left">
            <div class="pl prof-id-shield banner-${curBnId}${curShStyle ? " has-custom-shield" : ""}${curShShapeCls}${curShFxCls}" id="prof-id-shield" data-banner-id="${curBnId}" style="${curShStyle}">
              <div class="pl-banner-shield" id="prof-id-shield-svg" aria-hidden="true">
                ${curShSvg}
              </div>
              <div class="prof-id-disc" id="prof-id-disc">
                <div class="pl-av-wrap" id="prof-medallion" title="Натисни, щоб змінити аватар">${safeAvSvg}</div>
                <span class="prof-id-frame" id="prof-id-frame">${safeActiveFrSvg}</span>
              </div>
              <div class="${profHpCls}" id="prof-id-hp-pill"${profHpStyle}>
                ${profHpDecor}
                <small>100 ${UI_IC.heart} · 10 ${UI_IC.card}</small>
              </div>
            </div>
          </div>

          <div class="prof-id-right">
            <label class="prof-nick-box" title="Натисни, щоб змінити нікнейм">
              <input type="text" class="prof-nick-inp" id="prof-name-inp" maxlength="14" value="${nickVal.replace(/"/g, "&quot;")}" aria-label="Нікнейм гравця">
              <span class="prof-nick-pen">${UI_IC.pen}</span>
            </label>
            <div class="prof-id-badges">
              <span class="prof-rank-pill" id="prof-rank-pill" ${activeTitleColor ? `style="color:${activeTitleColor};border-color:${activeTitleColor}"` : ""}>${UI_IC.diamond} ${rankTitle}</span>
              <button type="button" class="prof-league-mini" id="prof-open-glory" style="--lg-col:${curLeague.color}" title="Дорога Олімпу">
                ${curLeague.icon()}<b>${PROFILE.trophies || 0}</b><span>${curLeague.name}</span>
              </button>
            </div>
          </div>
        </div>

        ${profActionBarHtml}

        <div class="prof-stats-grid-4">
          <div class="prof-stat-tile">
            <span class="pst-ico is-win">${UI_IC.trophy}</span>
            <b class="pst-num">${PROFILE.wins}<small>${winRate}%</small></b>
            <span class="pst-lbl">Перемоги</span>
          </div>
          <div class="prof-stat-tile">
            <span class="pst-ico is-streak">${UI_IC.fire}</span>
            <b class="pst-num">${PROFILE.streak}</b>
            <span class="pst-lbl">Серія</span>
          </div>
          <div class="prof-stat-tile">
            <span class="pst-ico is-hit">${hitSvg}</span>
            <b class="pst-num">${PROFILE.bestHit > 0 ? "−" + PROFILE.bestHit : "—"}</b>
            <span class="pst-lbl">Макс. удар</span>
          </div>
          <div class="prof-stat-tile is-fav" style="--fav-c:${favRarityCol}">
            <span class="pst-fav-ico">${favIcon}</span>
            <b class="pst-fav-name">${favName}</b>
            <span class="pst-lbl">Топ карта</span>
          </div>
        </div>

        <div class="prof-lock-hint" id="prof-lock-hint" style="display:none"></div>
        ${wardrobeSectionHtml}
        ${!isCustomizing && window.DCARD_CLOUD ? DCARD_CLOUD.renderProfileCloudCardHtml() : ""}
        ${!isCustomizing && window.DCARD_CLOUD ? DCARD_CLOUD.renderProfileHistoryHtml() : ""}
      </div>
    </div>
  `;

  ov.onclick = (ev) => {
    if (ev.target === ov) closeProfileModal();
  };
  const closeBtn = $("prof-close");
  if (closeBtn) closeBtn.onclick = closeProfileModal;
  if (window.DCARD_CLOUD) DCARD_CLOUD.bindProfileCloudEvents();

  const openGlBtn = $("prof-open-glory");
  if (openGlBtn) {
    openGlBtn.onclick = () => {
      closeProfileModal();
      openGloryModal();
    };
  }
  const openMktBtn = $("prof-open-market");
  if (openMktBtn) {
    openMktBtn.onclick = () => {
      closeProfileModal();
      if (window.DCARD_MARKET) window.DCARD_MARKET.openMarketModal("cases");
    };
  }

  const toggleCustBtn = $("prof-toggle-customize");
  const doneCustBtn = $("prof-wardrobe-done");
  const toggleCustomizeMode = () => {
    window._profCustomizeOpen = !window._profCustomizeOpen;
    snd("swap");
    renderProfileModal();
  };
  if (toggleCustBtn) toggleCustBtn.onclick = toggleCustomizeMode;
  if (doneCustBtn) doneCustBtn.onclick = toggleCustomizeMode;

  ov.querySelectorAll("[data-pwflt]").forEach(fb => {
    fb.onclick = () => {
      window._profWardrobeFilter = fb.getAttribute("data-pwflt") || "all";
      snd("throw");
      renderProfileModal();
    };
  });

  ov.querySelectorAll("[data-pwtab]").forEach(tb => {
    tb.onclick = () => {
      const k = tb.getAttribute("data-pwtab");
      window._profWardrobeTab = k;
      ov.querySelectorAll("[data-pwtab]").forEach(x => x.classList.toggle("act", x === tb));
      ov.querySelectorAll("[data-pwpane]").forEach(p => p.classList.toggle("act", p.getAttribute("data-pwpane") === k));
      snd("throw");
    };
  });

  const showLockHint = (lockSpec, btn) => {
    snd("thud");
    btn.classList.remove("lock-shake");
    void btn.offsetWidth;
    btn.classList.add("lock-shake");
    const hint = $("prof-lock-hint");
    if (!hint) return;
    const [src, rawReq] = String(lockSpec || "").split(":");
    const req = Number(rawReq || lockSpec || 0);
    hint.style.display = "flex";
    if (src === "market") {
      hint.innerHTML = `${UI_IC.lock} Цей предмет відкривається у <b>«Ринку»</b> (кейси або «Вітрина дня»). <button type="button" class="prof-mkt-shortcut" id="hint-go-mkt">Відкрити Ринок</button>`;
      const goMkt = $("hint-go-mkt");
      if (goMkt) goMkt.onclick = () => { closeProfileModal(); if (window.DCARD_MARKET) window.DCARD_MARKET.openMarketModal("cases"); };
    } else if (src === "campaign3_chest") {
      hint.innerHTML = `${UI_IC.flask} Збери <b>${req} ${UI_IC.star}</b> у Главі III <b>«Болото Гідри»</b> та відкрий скриню нагород у сайдбарі карти.`;
    } else if (src === "campaign3") {
      const cn3 = typeof CAMPAIGN_CHAPTER_3 !== "undefined" ? CAMPAIGN_CHAPTER_3.find(n => n.lvl === req) : null;
      const lvlDesc3 = cn3
        ? (cn3.isSide ? `таємне випробування <b>«${cn3.title}»</b>` : `рівень <b>${cn3.lvl} («${cn3.title}»)</b>`)
        : `рівень <b>${req}</b>`;
      hint.innerHTML = `${UI_IC.flask} Пройди ${lvlDesc3} у Главі III <b>«Болото Гідри»</b> («Шлях Арен»), щоб відкрити цю нагороду.`;
    } else if (src === "campaign2_chest") {
      hint.innerHTML = `${UI_IC.snow} Збери <b>${req} ${UI_IC.star}</b> у Главі II <b>«Піки Гіпербореї»</b> та відкрий скриню нагород у сайдбарі карти.`;
    } else if (src === "campaign2") {
      const cn2 = typeof CAMPAIGN_CHAPTER_2 !== "undefined" ? CAMPAIGN_CHAPTER_2.find(n => n.lvl === req) : null;
      const lvlDesc2 = cn2
        ? (cn2.isSide ? `таємне випробування <b>«${cn2.title}»</b>` : `рівень <b>${cn2.lvl} («${cn2.title}»)</b>`)
        : `рівень <b>${req}</b>`;
      hint.innerHTML = `${UI_IC.snow} Пройди ${lvlDesc2} у Главі II <b>«Піки Гіпербореї»</b> («Шлях Арен»), щоб відкрити цю нагороду.`;
    } else if (src === "campaign") {
      const cn = typeof CAMPAIGN_CHAPTER_1 !== "undefined" ? CAMPAIGN_CHAPTER_1.find(n => n.lvl === req) : null;
      const lvlDesc = cn
        ? (cn.isSide ? `таємне випробування <b>«${cn.title}»</b>` : `рівень <b>${cn.lvl} («${cn.title}»)</b>`)
        : `рівень <b>${req}</b>`;
      hint.innerHTML = `${UI_IC.map} Пройди ${lvlDesc} у кампанії <b>«Шлях Арен»</b>, щоб отримати цю нагороду.`;
    } else {
      const diff = Math.max(0, req - (PROFILE.trophies || 0));
      hint.innerHTML = diff > 0
        ? `${UI_IC.lock} Потрібно <b>${req} ${UI_IC.trophy}</b> на «Дорозі Олімпу» (залишилось ще <b>${diff} ${UI_IC.trophy}</b>).`
        : `${UI_IC.sparkle} Поріг <b>${req} ${UI_IC.trophy}</b> досягнуто! Забери цю нагороду на <b>«Дорозі Олімпу»</b>.`;
    }
  };

  const nameInp = $("prof-name-inp");
  if (nameInp) {
    nameInp.oninput = () => {
      PROFILE.name = (nameInp.value || "").slice(0, 14);
      if ($("prof-pill-nick")) $("prof-pill-nick").textContent = PROFILE.name.trim() || "ТИ";
      saveProfile();
    };
    nameInp.onblur = () => {
      if (!PROFILE.name.trim()) PROFILE.name = "ТИ";
      nameInp.value = PROFILE.name;
      if ($("prof-pill-nick")) $("prof-pill-nick").textContent = PROFILE.name;
      saveProfile();
    };
  }

  const refreshLivePreview = () => {
    const shEl = $("prof-id-shield");
    if (shEl) {
      const bnObj = PL_BANNERS[PROFILE.banner || 0] || PL_BANNERS[0];
      const bId = (bnObj && bnObj.id) || "obsidian";
      const shMeta = resolveShieldMeta(bnObj);
      const sc = (shMeta && shMeta.colors) || (bnObj && bnObj.shieldColors) || null;
      const shShapeCls = shMeta && shMeta.shape ? ` sh-shape-${shMeta.shape}` : "";
      const shFxCls = shMeta && shMeta.fxClass ? ` ${shMeta.fxClass}` : "";
      const liveSeq = ++_plaqueMaskSeq;
      shEl.className = `pl prof-id-shield banner-${bId}${sc ? " has-custom-shield" : ""}${shShapeCls}${shFxCls}`;
      shEl.setAttribute("data-banner-id", bId);
      if (sc) {
        shEl.style.setProperty("--sh-fill", sc.fill);
        shEl.style.setProperty("--sh-stroke", sc.stroke);
        shEl.style.setProperty("--sh-inner", sc.inner);
        shEl.style.setProperty("--sh-glow", sc.glow);
        shEl.style.setProperty("--sh-disc1", sc.disc1);
        shEl.style.setProperty("--sh-disc2", sc.disc2);
      } else {
        ["--sh-fill", "--sh-stroke", "--sh-inner", "--sh-glow", "--sh-disc1", "--sh-disc2"].forEach(k => shEl.style.removeProperty(k));
      }
      const shSvgWrap = $("prof-id-shield-svg");
      if (shSvgWrap) {
        shSvgWrap.innerHTML = resolveShieldSvgHtml(bnObj, `prof_${liveSeq}`);
      }
      const avWrap = $("prof-medallion");
      if (avWrap) {
        const rawAv = AV_SVG[PROFILE.crest || 0] || AV_SVG[0];
        avWrap.innerHTML = window.uniquifySvgIds ? window.uniquifySvgIds(rawAv) : rawAv;
      }
      const frWrap = $("prof-id-frame");
      if (frWrap) {
        const fr = mkt ? mkt.getAvatarFrameById(PROFILE.avatarFrame || "none") : null;
        const rawFr = (fr && fr.id !== "none") ? fr.renderSvg() : "";
        frWrap.innerHTML = (rawFr && window.uniquifySvgIds) ? window.uniquifySvgIds(rawFr) : rawFr;
      }
      const hpPillEl = $("prof-id-hp-pill");
      if (hpPillEl) {
        const hpT = resolveFrameHpTheme(PROFILE.avatarFrame || "none", `prof_${liveSeq}`);
        hpPillEl.className = `pl-hp-pill prof-id-hp-pill hp-bar--frame-${hpT.frameId || "none"}${hpT.shapeClass ? " " + hpT.shapeClass : ""}${hpT.animClass ? " " + hpT.animClass : ""}`;
        hpPillEl.style.cssText = hpT.styleAttr || "";
        hpPillEl.innerHTML = `${hpT.decorSvg ? `<span class="pl-hp-decor" aria-hidden="true">${hpT.decorSvg}</span>` : ""}<small>100 ${UI_IC.heart} · 10 ${UI_IC.card}</small>`;
      }
    }
    const idCard = $("prof-id-card");
    if (idCard && mkt) {
      const pb = mkt.getProfileBannerById(PROFILE.profileBanner || "default");
      idCard.className = `prof-id-card ${pb.fxClass || ""}`;
      idCard.style.setProperty("--pb-bg", pb.bg);
      idCard.style.setProperty("--pb-border", pb.border);
    }
    const curTitle = PROFILE.activeTitle || autoRank;
    const tCol = mkt ? mkt.getTitleColor(PROFILE.activeTitle) : "";
    const rankEl = $("prof-rank-pill");
    if (rankEl) {
      rankEl.innerHTML = `${UI_IC.diamond} ${curTitle}`;
      rankEl.style.color = tCol || "";
      rankEl.style.borderColor = tCol || "";
    }
  };

  ov.querySelectorAll("[data-pbanner]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.profileBanner = btn.getAttribute("data-pbanner") || "default";
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-pbanner]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  ov.querySelectorAll("[data-aframe]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.avatarFrame = btn.getAttribute("data-aframe") || "none";
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-aframe]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  ov.querySelectorAll("[data-crest]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.crest = parseInt(btn.getAttribute("data-crest"), 10) || 0;
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-crest]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  ov.querySelectorAll("[data-banner]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.banner = parseInt(btn.getAttribute("data-banner"), 10) || 0;
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-banner]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  ov.querySelectorAll("[data-cback]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.cardBack = btn.getAttribute("data-cback") || "classic";
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-cback]").forEach(b => {
        const isMe = b === btn;
        b.classList.toggle("act", isMe);
        const sub = b.querySelector(".cb-sub");
        if (sub) sub.textContent = isMe ? "Обрано" : "Доступно";
      });
      snd("throw");
    };
  });

  ov.querySelectorAll("[data-title-val]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const lockReq = btn.getAttribute("data-locked");
      if (lockReq) { showLockHint(lockReq, btn); return; }
      PROFILE.activeTitle = btn.getAttribute("data-title-val") || "";
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-title-val]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  const med = $("prof-medallion");
  if (med) {
    med.onclick = () => {
      const unlockedIdxs = AVATARS.map((av, idx) => (!getGloryLockInfo("avatar", av.id).locked ? idx : -1)).filter(i => i >= 0);
      if (!unlockedIdxs.length) return;
      const curPos = unlockedIdxs.indexOf(PROFILE.crest || 0);
      PROFILE.crest = unlockedIdxs[(curPos + 1) % unlockedIdxs.length];
      saveProfile();
      refreshLivePreview();
      ov.querySelectorAll("[data-crest]").forEach(b => b.classList.toggle("act", parseInt(b.getAttribute("data-crest"), 10) === PROFILE.crest));
      snd("throw");
    };
  }
}

// ===== МОДАЛЬНЕ ВІКНО «ДОРОГА ОЛІМПУ» (GLORY ROAD) =====
let _rewardRevealDoneCb = null;

function closeRewardRevealModal() {
  const ov = $("reward-reveal-ov");
  if (!ov || !ov.classList.contains("open")) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  setTimeout(() => { if (!ov.classList.contains("open")) ov.innerHTML = ""; }, 260);
  const cb = _rewardRevealDoneCb;
  _rewardRevealDoneCb = null;
  if (typeof cb === "function") cb();
}

function showRewardRevealModal(reward, opts = {}) {
  const ov = $("reward-reveal-ov");
  if (!ov || !reward) {
    if (typeof opts.onClose === "function") opts.onClose();
    return;
  }
  _rewardRevealDoneCb = opts.onClose || null;

  const type = reward.type;
  const itemId = reward.itemId;
  const label = reward.label || "Нова нагорода";
  const catMap = {
    cardBack: "СОРОЧКА КАРТ",
    avatar: "НОВИЙ АВАТАР",
    banner: "ЩИТ БОЮ",
    profileBanner: "ПЛАШКА ПРОФІЛЮ",
    avatarFrame: "РАМКА АВАТАРА",
    title: "ПОЧЕСНИЙ ТИТУЛ",
    case: "ТРОФЕЙНИЙ КЕЙС",
    tokens: "ПАК ЖЕТОНІВ"
  };
  const catLabel = reward.cat ? String(reward.cat).toUpperCase() : (catMap[type] || "НАГОРОДА");
  const sourceLabel = opts.sourceLabel || "ДОРОГА ОЛІМПУ";
  const subText = opts.subtitle || (type === "case"
    ? "Відкрий скриню просто зараз або збережи в інвентарі «Ринку»"
    : type === "tokens"
      ? "Жетони вже зараховано на твій баланс Скарбниці!"
      : "Додано до твоєї колекції в Профілі");

  let showcaseHtml = "";
  let accentCol = "#fde047";
  if (type === "case" && window.DCARD_MARKET) {
    const r = window.DCARD_MARKET.RARITY_BY_KEY[reward.caseRarity] || window.DCARD_MARKET.RARITIES[0];
    accentCol = r.bright;
    showcaseHtml = `
      <div class="rr-stage rr-type-case">
        <div class="rr-burst-ring"></div>
        <div class="rr-case-box">${window.DCARD_MARKET.chestSvg(r.key, false)}</div>
      </div>`;
  } else if (type === "tokens" && window.DCARD_MARKET) {
    const r = window.DCARD_MARKET.RARITY_BY_KEY[reward.tokenRarity] || window.DCARD_MARKET.RARITIES[0];
    accentCol = r.bright;
    showcaseHtml = `
      <div class="rr-stage rr-type-tokens">
        <div class="rr-burst-ring"></div>
        <div class="rr-tok-box">${window.DCARD_MARKET.tokenSvg(r.key)}<b>+${reward.amount}</b></div>
      </div>`;
  } else if (type === "cardBack") {
    const cbObj = CARD_BACKS.find(c => c.id === itemId);
    accentCol = cbObj?.accent || "#fde047";
    showcaseHtml = `
      <div class="rr-stage rr-type-cardBack">
        <div class="rr-burst-ring"></div>
        <div class="rr-card-3d-wrap">
          <div class="rr-card-3d cback-${itemId}">
            ${backSvg("s", itemId)}
            <span class="rr-card-sheen"></span>
          </div>
        </div>
      </div>`;
  } else if (type === "avatar") {
    const av = AVATARS.find(a => a.id === itemId);
    accentCol = "#38bdf8";
    showcaseHtml = `
      <div class="rr-stage rr-type-avatar">
        <div class="rr-burst-ring"></div>
        <div class="rr-burst-ring r2"></div>
        <div class="rr-avatar-orb">
          <div class="rr-avatar-inner">${av ? av.svg : AV_SVG[0]}</div>
          <span class="rr-orbit-star s1">${UI_IC.diamond}</span>
          <span class="rr-orbit-star s2">${UI_IC.diamond}</span>
          <span class="rr-orbit-star s3">${UI_IC.star}</span>
        </div>
      </div>`;
  } else if (type === "banner") {
    const bn = PL_BANNERS.find(b => b.id === itemId);
    accentCol = "#f59e0b";
    showcaseHtml = `
      <div class="rr-stage rr-type-banner">
        <div class="rr-burst-ring"></div>
        <div class="rr-shield-drop banner-${itemId}">
          <div class="rr-shield-body" style="background:${bn ? bn.preview : "#1e293b"}">
            <span class="rr-shield-sheen"></span>
          </div>
        </div>
      </div>`;
  } else {
    const tObj = PROFILE_TITLES.find(x => x.id === itemId);
    accentCol = tObj?.color || "#fde047";
    showcaseHtml = `
      <div class="rr-stage rr-type-title">
        <div class="rr-burst-ring"></div>
        <div class="rr-title-ribbon" style="--ttl-c:${accentCol}">
          <span class="rr-ribbon-orn">${UI_IC.diamond}</span>
          <b>«${label}»</b>
          <span class="rr-ribbon-orn">${UI_IC.diamond}</span>
        </div>
      </div>`;
  }

  const alreadyEquipped = (type === "case" || type === "tokens") ? true : isGloryRewardEquipped({ type, itemId, label });

  const actionsHtml = type === "case"
    ? `<button type="button" class="rr-btn rr-btn-equip" id="rr-open-case-btn">${UI_IC.sparkle} Відкрити зараз</button>
       <button type="button" class="rr-btn rr-btn-close" id="rr-ok-btn">В інвентар кейсів</button>`
    : type === "tokens"
      ? `<button type="button" class="rr-btn rr-btn-equip" id="rr-ok-btn">${UI_IC.check} Забрати жетони</button>`
      : `${!alreadyEquipped ? `<button type="button" class="rr-btn rr-btn-equip" id="rr-equip-btn">${UI_IC.sparkle} Одягти одразу</button>` : ""}
         <button type="button" class="rr-btn ${alreadyEquipped ? "rr-btn-equip" : "rr-btn-close"}" id="rr-ok-btn">${alreadyEquipped ? `${UI_IC.check} Чудово!` : "В колекцію"}</button>`;

  ov.innerHTML = `
    <div class="rr-backdrop"></div>
    <div class="rr-rays" style="--rr-col:${accentCol}"></div>
    <div class="rr-modal" style="--rr-col:${accentCol}">
      <div class="rr-eyebrow">${UI_IC.diamond} ${sourceLabel} · ВИ ОТРИМАЛИ ${UI_IC.diamond}</div>
      <div class="rr-cat">${catLabel}</div>
      ${showcaseHtml}
      <h2 class="rr-name">${label}</h2>
      <p class="rr-sub">${subText}</p>
      <div class="rr-actions">
        ${actionsHtml}
      </div>
    </div>
  `;

  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");

  snd("win");
  snd("coins");
  if (typeof bell === "function") setTimeout(() => bell(), 140);

  requestAnimationFrame(() => {
    const stageEl = ov.querySelector(".rr-stage");
    if (stageEl) {
      spawnGlorySparks(stageEl);
      setTimeout(() => { if (ov.classList.contains("open")) spawnGlorySparks(stageEl); }, 320);
    }
  });

  const openCaseNowBtn = $("rr-open-case-btn");
  if (openCaseNowBtn && type === "case" && window.DCARD_MARKET) {
    openCaseNowBtn.onclick = () => {
      closeRewardRevealModal();
      window.DCARD_MARKET.openCaseFromInventory(reward.caseRarity || "common");
    };
  }
  const equipBtn = $("rr-equip-btn");
  if (equipBtn) {
    equipBtn.onclick = () => {
      equipGloryReward({ type, itemId, label });
      if ($("glory-ov")?.classList.contains("open")) renderGloryModal();
      if ($("profile-ov")?.classList.contains("open")) renderProfileModal();
      closeRewardRevealModal();
    };
  }
  const okBtn = $("rr-ok-btn");
  if (okBtn) okBtn.onclick = () => { snd("throw"); closeRewardRevealModal(); };
  ov.onclick = (ev) => {
    if (ev.target === ov || ev.target.classList.contains("rr-backdrop")) {
      snd("throw");
      closeRewardRevealModal();
    }
  };
}

function updateGloryTrackFill(ov, tr) {
  if (!ov) return;
  const line = ov.querySelector(".glory-track-line");
  const fill = ov.querySelector(".glory-track-fill");
  const dots = Array.from(ov.querySelectorAll(".glory-node .gn-dot"));
  const count = GLORY_ROAD_REWARDS.length;
  if (!line || !fill || !dots.length || !count) return;

  const lineRect = line.getBoundingClientRect();
  if (!lineRect.width) return;

  const centers = dots.map(d => {
    const r = d.getBoundingClientRect();
    return (r.left + r.width / 2) - lineRect.left;
  });

  let fillPx = 0;
  if (tr <= 0) {
    fillPx = 0;
  } else if (tr >= GLORY_ROAD_REWARDS[count - 1].trophies) {
    fillPx = centers[count - 1];
  } else if (tr < GLORY_ROAD_REWARDS[0].trophies) {
    const frac = tr / Math.max(1, GLORY_ROAD_REWARDS[0].trophies);
    fillPx = centers[0] * frac;
  } else {
    let passedIdx = 0;
    for (let i = 0; i < count; i++) {
      if (tr >= GLORY_ROAD_REWARDS[i].trophies) passedIdx = i;
    }
    const prevT = GLORY_ROAD_REWARDS[passedIdx].trophies;
    const nextT = GLORY_ROAD_REWARDS[passedIdx + 1].trophies;
    const segFrac = (tr - prevT) / Math.max(1, nextT - prevT);
    fillPx = centers[passedIdx] + (centers[passedIdx + 1] - centers[passedIdx]) * segFrac;
  }
  fill.style.width = `${Math.max(0, Math.min(lineRect.width, fillPx)).toFixed(1)}px`;
}

function bindGloryCollapsibleHeader(ov) {
  if (!ov) return;
  const scrollEl = ov.querySelector(".glory-modal");
  const headerEl = ov.querySelector(".glory-head");
  if (!scrollEl || !headerEl) return;
  if (typeof window.DCARD_bindCollapsibleHeader === "function") {
    window.DCARD_bindCollapsibleHeader(scrollEl, headerEl, { collapseAt: 40, expandAt: 15 });
    return;
  }
  if (scrollEl._gloryCollapseBound) return;
  scrollEl._gloryCollapseBound = true;
  let rafId = 0;
  scrollEl.addEventListener("scroll", () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      const st = scrollEl.scrollTop || 0;
      if (st > 40) headerEl.classList.add("is-collapsed");
      else if (st < 15) headerEl.classList.remove("is-collapsed");
    });
  }, { passive: true });
}

function openGloryModal() {
  const ov = $("glory-ov");
  if (!ov) return;
  renderGloryModal();
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  bindGloryCollapsibleHeader(ov);
  snd("swap");
  requestAnimationFrame(() => {
    updateGloryTrackFill(ov, PROFILE.trophies || 0);
    const strip = ov.querySelector(".glory-strip-scroll");
    const target = ov.querySelector(".glory-node.can-claim") || ov.querySelector(".glory-node.is-next") || ov.querySelector(".glory-node:last-child");
    if (strip && target) {
      strip.scrollTo({ left: Math.max(0, target.offsetLeft - strip.clientWidth / 2 + target.clientWidth / 2), behavior: "smooth" });
    }
  });
}

function closeGloryModal() {
  const ov = $("glory-ov");
  if (!ov) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  snd("throw");
  if ($("ov") && $("ov").style.display !== "none") {
    renderBentoHub("");
  }
}

function spawnGlorySparks(anchorEl) {
  if (!anchorEl) return;
  const r = anchorEl.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 24; i++) {
    const sp = document.createElement("span");
    sp.className = "glory-spark-pt";
    const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
    const dist = 42 + Math.random() * 72;
    sp.style.left = `${cx}px`;
    sp.style.top = `${cy}px`;
    sp.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    sp.style.setProperty("--dy", `${Math.sin(ang) * dist - 18}px`);
    sp.style.setProperty("--sz", `${4 + Math.random() * 5}px`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 840);
  }
}

function isGloryRewardEquipped(m) {
  if (m.type === "avatar") {
    const idx = AVATARS.findIndex(a => a.id === m.itemId);
    return idx >= 0 && PROFILE.crest === idx;
  }
  if (m.type === "banner") {
    const idx = PL_BANNERS.findIndex(b => b.id === m.itemId);
    return idx >= 0 && PROFILE.banner === idx;
  }
  if (m.type === "cardBack") return (PROFILE.cardBack || "classic") === m.itemId;
  if (m.type === "title") {
    const t = PROFILE_TITLES.find(x => x.id === m.itemId);
    return (!!t && PROFILE.activeTitle === t.name) || (!!m.label && PROFILE.activeTitle === m.label);
  }
  return false;
}

function equipGloryReward(m) {
  if (m.type === "avatar") {
    const idx = AVATARS.findIndex(a => a.id === m.itemId);
    if (idx >= 0) PROFILE.crest = idx;
  } else if (m.type === "banner") {
    const idx = PL_BANNERS.findIndex(b => b.id === m.itemId);
    if (idx >= 0) PROFILE.banner = idx;
  } else if (m.type === "cardBack") {
    PROFILE.cardBack = m.itemId;
  } else if (m.type === "title") {
    const t = PROFILE_TITLES.find(x => x.id === m.itemId);
    if (t) PROFILE.activeTitle = t.name;
    else if (m.label) PROFILE.activeTitle = m.label;
  }
  saveProfile();
  snd("anvil");
}

function renderGloryRewardPreview(m) {
  if (m.type === "case" && window.DCARD_MARKET) {
    const r = window.DCARD_MARKET.RARITY_BY_KEY[m.caseRarity] || window.DCARD_MARKET.RARITIES[0];
    return `<div class="gn-prev gn-prev-case" style="--rc:${r.color};--rb:${r.bright}">${window.DCARD_MARKET.chestSvg(r.key, false)}</div>`;
  }
  if (m.type === "tokens" && window.DCARD_MARKET) {
    const r = window.DCARD_MARKET.RARITY_BY_KEY[m.tokenRarity] || window.DCARD_MARKET.RARITIES[0];
    return `<div class="gn-prev gn-prev-tok" style="--rc:${r.color};--rb:${r.bright}">${window.DCARD_MARKET.tokenSvg(r.key)}<b>+${m.amount}</b></div>`;
  }
  if (m.type === "avatar") {
    const av = AVATARS.find(a => a.id === m.itemId);
    return `<div class="gn-prev gn-prev-av">${av ? av.svg : AV_SVG[0]}</div>`;
  }
  if (m.type === "banner") {
    const bn = PL_BANNERS.find(b => b.id === m.itemId);
    return `<div class="gn-prev gn-prev-bn"><div class="gn-shield-mini banner-${m.itemId}" style="background:${bn ? bn.preview : "#111"}"></div></div>`;
  }
  if (m.type === "cardBack") {
    return `<div class="gn-prev gn-prev-cb"><div class="gn-card-mini cback-${m.itemId}">${backSvg("s", m.itemId)}</div></div>`;
  }
  const t = PROFILE_TITLES.find(x => x.id === m.itemId);
  return `<div class="gn-prev gn-prev-ttl" style="--ttl-c:${t ? t.color : "#fde047"}"><span>«${m.label}»</span></div>`;
}

function renderGloryModal() {
  const ov = $("glory-ov");
  if (!ov) return;
  const tr = PROFILE.trophies || 0;
  const curLeague = getLeagueForTrophies(tr);
  const claimed = PROFILE.claimedRewards || [];
  const nextMile = getNextGloryMilestone(tr);

  const count = GLORY_ROAD_REWARDS.length;
  const nodeW = window.innerWidth <= 767 ? 148 : 164;
  const nodeGap = 16;
  const stepPx = nodeW + nodeGap;
  const firstCenterPx = nodeW / 2;
  const totalTrackPx = firstCenterPx + Math.max(0, count - 1) * stepPx;
  let fillPct = 0;
  if (tr <= 0) {
    fillPct = 0;
  } else if (tr >= GLORY_ROAD_REWARDS[count - 1].trophies) {
    fillPct = 100;
  } else if (tr < GLORY_ROAD_REWARDS[0].trophies) {
    const frac = tr / Math.max(1, GLORY_ROAD_REWARDS[0].trophies);
    fillPct = (firstCenterPx * frac / totalTrackPx) * 100;
  } else {
    let passedIdx = 0;
    for (let i = 0; i < count; i++) {
      if (tr >= GLORY_ROAD_REWARDS[i].trophies) passedIdx = i;
    }
    const prevT = GLORY_ROAD_REWARDS[passedIdx].trophies;
    const nextT = GLORY_ROAD_REWARDS[passedIdx + 1].trophies;
    const segFrac = (tr - prevT) / Math.max(1, nextT - prevT);
    const posPx = firstCenterPx + (passedIdx + segFrac) * stepPx;
    fillPct = Math.max(0, Math.min(100, (posPx / totalTrackPx) * 100));
  }

  const leaguesStrip = TROPHY_LEAGUES.map(lg => {
    const isCur = lg.id === curLeague.id;
    const isDone = tr > lg.max;
    return `
      <div class="gl-league-chip ${isCur ? "cur" : ""} ${isDone ? "done" : ""}" style="--lg-col:${lg.color}">
        <span class="gllc-ico">${lg.icon()}</span>
        <span class="gllc-txt">
          <b>${lg.name}</b>
          <small>${lg.max === Infinity ? `${lg.min}+` : `${lg.min}–${lg.max}`} ${UI_IC.trophy}</small>
        </span>
      </div>`;
  }).join("");

  const nodesHtml = GLORY_ROAD_REWARDS.map(m => {
    const reached = tr >= m.trophies;
    const isClaimed = claimed.includes(m.id);
    const canClaim = reached && !isClaimed;
    const isNext = nextMile && nextMile.id === m.id;
    const equipped = isClaimed && isGloryRewardEquipped(m);

    let actionBtn = "";
    if (canClaim) {
      actionBtn = `<button type="button" class="gn-btn claim" data-gl-claim="${m.id}">${UI_IC.sparkle} Забрати</button>`;
    } else if (isClaimed) {
      if (m.type === "case" || m.type === "tokens") {
        actionBtn = `<button type="button" class="gn-btn equipped" disabled>${UI_IC.check} Отримано</button>`;
      } else {
        actionBtn = equipped
          ? `<button type="button" class="gn-btn equipped" disabled>${UI_IC.check} Одягнено</button>`
          : `<button type="button" class="gn-btn equip" data-gl-equip="${m.id}">Одягти</button>`;
      }
    } else {
      actionBtn = `<div class="gn-lock-pill">${UI_IC.lock} ${m.trophies} ${UI_IC.trophy}</div>`;
    }

    return `
      <div class="glory-node ${reached ? "reached" : ""} ${canClaim ? "can-claim" : ""} ${isClaimed ? "claimed" : ""} ${isNext ? "is-next" : ""}">
        <div class="gn-milestone-tag">${m.trophies} ${UI_IC.trophy}</div>
        <div class="gn-dot"><i></i></div>
        <div class="gn-card">
          <div class="gn-cat">${m.cat}</div>
          ${renderGloryRewardPreview(m)}
          <div class="gn-name">${m.label}</div>
          ${actionBtn}
        </div>
      </div>`;
  }).join("");

  const prevScroll = ov.querySelector(".glory-strip-scroll")?.scrollLeft || 0;

  ov.innerHTML = `
    <div class="glory-modal">
      <div class="glory-head">
        <div class="glory-league-banner" style="--lg-col:${curLeague.color};--lg-glow:${curLeague.glow}">
          <div class="glb-crest">${curLeague.icon()}</div>
          <div class="glb-info">
            <div class="glb-eyebrow">ДОРОГА ОЛІМПУ · ПОТОЧНА ЛІГА</div>
            <div class="glb-title">${curLeague.name}</div>
            <div class="glb-sub">
              ${tr < 200 ? `${UI_IC.shield} Захист новачка активний: до 200 ${UI_IC.trophy} кубки при поразці не списуються` : `${UI_IC.fire} Серія від 2 перемог поспіль додає бонус +5 ${UI_IC.trophy} до нагороди`}
            </div>
          </div>
          <div class="glb-counter">
            <span class="glbc-num">${UI_IC.trophy} ${tr}</span>
            <small>${nextMile ? `До «${nextMile.label}»: ще ${nextMile.trophies - tr} ${UI_IC.trophy}` : "Усі віхи Олімпу підкорено!"}</small>
          </div>
        </div>
        <button type="button" class="set-close-x" id="glory-close" title="Закрити (Esc)">${UI_IC.close}</button>
      </div>

      <div class="glory-leagues-bar">${leaguesStrip}</div>

      <div class="glory-strip-scroll">
        <div class="glory-track-wrap">
          <div class="glory-track-line">
            <div class="glory-track-fill" style="width:${fillPct.toFixed(1)}%"></div>
          </div>
          <div class="glory-nodes-row">${nodesHtml}</div>
        </div>
      </div>
    </div>
  `;

  if (prevScroll > 0) {
    const st = ov.querySelector(".glory-strip-scroll");
    if (st) st.scrollLeft = prevScroll;
  }

  ov.onclick = (ev) => { if (ev.target === ov) closeGloryModal(); };
  const gClose = $("glory-close");
  if (gClose) gClose.onclick = closeGloryModal;

  requestAnimationFrame(() => updateGloryTrackFill(ov, tr));

  ov.querySelectorAll("[data-gl-claim]").forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-gl-claim");
      const m = GLORY_ROAD_REWARDS.find(x => x.id === id);
      if (!m || (PROFILE.trophies || 0) < m.trophies) return;
      if (PROFILE.claimedRewards.includes(id)) return;
      PROFILE.claimedRewards.push(id);
      if (m.type === "case" && window.DCARD_MARKET) {
        window.DCARD_MARKET.addCaseToInventory(m.caseRarity || "common", 1);
      } else if (m.type === "tokens" && window.DCARD_MARKET) {
        window.DCARD_MARKET.grantTokens(m.tokenRarity || "common", m.amount || 0);
      }
      saveProfile();
      spawnGlorySparks(btn);
      renderGloryModal();
      showRewardRevealModal(m, {
        sourceLabel: `ДОРОГА ОЛІМПУ · ${m.trophies} ${UI_IC.trophy}`
      });
    };
  });

  ov.querySelectorAll("[data-gl-equip]").forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-gl-equip");
      const m = GLORY_ROAD_REWARDS.find(x => x.id === id);
      if (!m) return;
      equipGloryReward(m);
      renderGloryModal();
    };
  });

  bindGloryCollapsibleHeader(ov);
}

function renderBentoHub(resultTitle = "") {
  const root = $("bento-root");
  if (!root) return;
  const hasActiveGame = P.length && alive().length > 1 && isPaused;
  const rankTitle = PROFILE.activeTitle || (PROFILE.wins >= 15 ? "Чемпіон Олімпу" : PROFILE.wins >= 7 ? "Ветеран Арени" : PROFILE.wins >= 2 ? "Загартований Дуелянт" : "Шукач Слави");
  const avSvg = AV_SVG[PROFILE.crest || 0] || AV_SVG[0];
  const pNick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
  const curTr = PROFILE.trophies || 0;
  const curLeague = getLeagueForTrophies(curTr);
  const nextMile = getNextGloryMilestone(curTr);
  const passedMiles = GLORY_ROAD_REWARDS.filter(m => curTr >= m.trophies);
  const prevMileTr = passedMiles.length ? passedMiles[passedMiles.length - 1].trophies : 0;
  const lastMileTr = GLORY_ROAD_REWARDS.length ? GLORY_ROAD_REWARDS[GLORY_ROAD_REWARDS.length - 1].trophies : 4100;
  const goalTr = nextMile ? nextMile.trophies : lastMileTr;
  const tpPct = nextMile
    ? Math.max(0, Math.min(100, Math.round(((curTr - prevMileTr) / Math.max(1, goalTr - prevMileTr)) * 100)))
    : 100;
  const unclaimedCnt = getUnclaimedGloryRewards().length;

  const battleBgParticles = `
    <div class="battle-fx-bg" aria-hidden="true">
      <div class="bfx-card c1">${SVG_IC.d}</div>
      <div class="bfx-card c2">${SVG_IC.a}</div>
      <div class="bfx-card c3">${SVG_IC.x}</div>
      <div class="bfx-spark s1"></div>
      <div class="bfx-spark s2"></div>
      <div class="bfx-spark s3"></div>
      <div class="bfx-spark s4"></div>
    </div>
  `;

  const tourBgParticles = `
    <div class="tour-fx-bg" aria-hidden="true">
      <div class="tfx-crown t1">${UI_IC.crown}</div>
      <div class="tfx-crown t2">${UI_IC.crown}</div>
      <div class="tfx-crown t3">${UI_IC.trophy}</div>
      <div class="tfx-coin m1"></div>
      <div class="tfx-coin m2"></div>
      <div class="tfx-coin m3"></div>
      <div class="tfx-star st1">${UI_IC.sparkle}</div>
      <div class="tfx-star st2">${UI_IC.star}</div>
    </div>
  `;

  const moiraiBgParticles = `
    <div class="moirai-fx-bg" aria-hidden="true">
      <div class="mfx-orb o1"></div>
      <div class="mfx-orb o2"></div>
      <svg class="mfx-threads-svg" viewBox="0 0 240 280" preserveAspectRatio="none">
        <path class="mfx-thread th1" d="M-10 46 C 58 18, 128 96, 250 54"/>
        <path class="mfx-thread th2" d="M-10 156 C 72 118, 152 198, 250 132"/>
        <path class="mfx-thread th3" d="M-10 236 C 84 196, 166 254, 250 206"/>
        <circle class="mfx-node" cx="62" cy="52" r="3"/>
        <circle class="mfx-node" cx="176" cy="158" r="3.2"/>
        <circle class="mfx-node" cx="98" cy="218" r="2.6"/>
      </svg>
      <div class="mfx-item mi1">
        <svg viewBox="0 0 40 40"><path d="M11 6h18M11 34h18M13 6c0 8 7 10 7 14s-7 6-7 14M27 6c0 8-7 10-7 14s7 6 7 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polygon points="15,9 25,9 20,17" fill="currentColor" fill-opacity="0.45"/><polygon points="15,31 25,31 20,24" fill="currentColor" fill-opacity="0.65"/><line x1="20" y1="18" x2="20" y2="24" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>
      </div>
      <div class="mfx-item mi2">
        <svg viewBox="0 0 44 44"><rect x="6" y="10" width="16" height="22" rx="3" transform="rotate(-14 14 21)" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><rect x="22" y="12" width="16" height="22" rx="3" transform="rotate(14 30 23)" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M15 7c4-3 10-3 14 0m-3-2 3 2-3 2M29 37c-4 3-10 3-14 0m3-2-3 2 3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="mfx-item mi3">
        <svg viewBox="0 0 40 40"><line x1="20" y1="4" x2="20" y2="36" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M13 13c3-4 11-4 14 0 2 5 2 9 0 14-3 4-11 4-14 0-2-5-2-9 0-14z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6"/><path d="M13.5 16.5c4 2 9 2 13 0M13.5 23.5c4-2 9-2 13 0M26 20c5 1 8 4 9 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      </div>
      <div class="mfx-item mi4">
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3.5 3"/><polygon points="20,6 23,16 33,20 23,24 20,34 17,24 7,20 17,16" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>
      </div>
      <div class="mfx-star ms1"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
      <div class="mfx-star ms2"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
      <div class="mfx-star ms3"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
    </div>
  `;

  const sapphireBgParticles = `
    <div class="sapphire-fx-bg" aria-hidden="true">
      <div class="efx-orb o1"></div>
      <div class="efx-orb o2"></div>
      <svg class="sfx-route-svg" viewBox="0 0 240 280" preserveAspectRatio="none">
        <path class="sfx-path" d="M22 252 C 56 206, 178 214, 194 156 C 208 104, 72 114, 62 62 C 56 34, 134 26, 212 34"/>
        <circle class="sfx-wp" cx="38" cy="232" r="4"/>
        <circle class="sfx-wp" cx="188" cy="166" r="4.5"/>
        <circle class="sfx-wp" cx="68" cy="72" r="4"/>
        <circle class="sfx-wp wp-end" cx="196" cy="34" r="5"/>
      </svg>
      <div class="sfx-item si1">
        <svg viewBox="0 0 44 44"><polygon points="6,14 22,5 38,14" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><line x1="8" y1="16.5" x2="36" y2="16.5" stroke="currentColor" stroke-width="1.7"/><line x1="12" y1="17" x2="12" y2="33" stroke="currentColor" stroke-width="2.4"/><line x1="22" y1="17" x2="22" y2="33" stroke="currentColor" stroke-width="2.4"/><line x1="32" y1="17" x2="32" y2="33" stroke="currentColor" stroke-width="2.4"/><rect x="6" y="33" width="32" height="3.5" rx="1" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.2"/></svg>
      </div>
      <div class="sfx-item si2">
        <svg viewBox="0 0 40 40"><path d="M20 4L7 9.5v9.8c0 8.2 5.4 13.8 13 16.7 7.6-2.9 13-8.5 13-16.7V9.5L20 4z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 10.5v18M13 18h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="18" r="3.4" fill="currentColor" fill-opacity="0.5"/></svg>
      </div>
      <div class="sfx-item si3">
        <svg viewBox="0 0 36 44"><path d="M9 10c0-3 4-3 4 0v2h10v-2c0-3 4-3 4 0s-2 4-4 4H13c-2 0-4-1-4-4z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="14" width="10" height="21" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/><line x1="16.5" y1="15" x2="16.5" y2="34" stroke="currentColor" stroke-width="1.1"/><line x1="19.5" y1="15" x2="19.5" y2="34" stroke="currentColor" stroke-width="1.1"/><rect x="9" y="35" width="18" height="4" rx="1" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.3"/></svg>
      </div>
      <div class="sfx-item si4">
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 2.5"/><polygon points="20,5 23,17 35,20 23,23 20,35 17,23 5,20 17,17" fill="currentColor" fill-opacity="0.36" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="20" cy="20" r="2.6" fill="currentColor"/></svg>
      </div>
      <div class="sfx-star sst1"><svg viewBox="0 0 24 24"><polygon points="12,2.5 14.9,8.6 21.6,9.5 16.7,14.2 17.9,20.9 12,17.7 6.1,20.9 7.3,14.2 2.4,9.5 9.1,8.6" fill="currentColor"/></svg></div>
      <div class="sfx-star sst2"><svg viewBox="0 0 24 24"><polygon points="12,2.5 14.9,8.6 21.6,9.5 16.7,14.2 17.9,20.9 12,17.7 6.1,20.9 7.3,14.2 2.4,9.5 9.1,8.6" fill="currentColor"/></svg></div>
      <div class="sfx-star sst3"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
    </div>
  `;

  const onlineBgParticles = `
    <div class="online-fx-bg" aria-hidden="true">
      <div class="ofx-orb o1"></div>
      <div class="ofx-orb o2"></div>
      <svg class="ofx-net-svg" viewBox="0 0 240 280" preserveAspectRatio="none">
        <path class="ofx-arc" d="M20 74 Q 120 18 220 82"/>
        <path class="ofx-arc" d="M18 214 Q 120 156 222 208"/>
        <line class="ofx-link" x1="48" y1="62" x2="188" y2="192"/>
        <line class="ofx-link" x1="192" y1="68" x2="54" y2="196"/>
        <circle class="ofx-node" cx="48" cy="62" r="3.5"/>
        <circle class="ofx-node" cx="192" cy="68" r="3.5"/>
        <circle class="ofx-node" cx="54" cy="196" r="3.2"/>
        <circle class="ofx-node" cx="188" cy="192" r="3.8"/>
      </svg>
      <div class="ofx-item oi1">
        <svg viewBox="0 0 44 44"><path d="M14 34C7 28 6 16 14 8M30 34c7-6 8-18 0-26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><g fill="currentColor" fill-opacity="0.48"><ellipse cx="9.5" cy="24" rx="4.2" ry="2.1" transform="rotate(-30 9.5 24)"/><ellipse cx="9" cy="17" rx="4.2" ry="2.1" transform="rotate(-12 9 17)"/><ellipse cx="12" cy="11" rx="4" ry="2" transform="rotate(20 12 11)"/><ellipse cx="34.5" cy="24" rx="4.2" ry="2.1" transform="rotate(30 34.5 24)"/><ellipse cx="35" cy="17" rx="4.2" ry="2.1" transform="rotate(12 35 17)"/><ellipse cx="32" cy="11" rx="4" ry="2" transform="rotate(-20 32 11)"/></g><path d="M17 35h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="ofx-item oi2">
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="5 3"/><polygon points="21,6 11,20 18.5,20 15.5,34 29,18 21,18" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>
      </div>
      <div class="ofx-item oi3">
        <svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="13" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/><ellipse cx="21" cy="21" rx="6.5" ry="13" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="21" cy="21" rx="13" ry="5.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="21" cy="21" r="2.8" fill="currentColor"/></svg>
      </div>
      <div class="ofx-item oi4">
        <svg viewBox="0 0 40 40"><path d="M12 31C6 25 6 15 13 9M28 31c6-6 6-16-1-22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polygon points="20,9 22.8,16.5 30,18 24,22.5 25.8,30 20,25.8 14.2,30 16,22.5 10,18 17.2,16.5" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>
      </div>
      <div class="ofx-spark os1"></div>
      <div class="ofx-spark os2"></div>
      <div class="ofx-spark os3"></div>
      <div class="ofx-spark os4"></div>
      <div class="ofx-star ost1"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
      <div class="ofx-star ost2"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg></div>
    </div>
  `;

  const mktHub = window.DCARD_MARKET || null;
  const hubBanner = mktHub ? mktHub.getProfileBannerById(PROFILE.profileBanner || "default") : null;
  const hubHasCustomBanner = !!(hubBanner && hubBanner.id !== "default");
  const hubFrameSvg = mktHub ? mktHub.getAvatarFrameById(PROFILE.avatarFrame || "none").renderSvg() : "";
  const hubTitleCol = mktHub ? mktHub.getTitleColor(PROFILE.activeTitle) : "";
  const rkHub = window.DCARD_RANKED || null;
  const curElo = Math.max(100, Math.round(Number(PROFILE.elo) || 1000));
  const curEloLeague = (rkHub && typeof rkHub.getEloLeague === "function") ? rkHub.getEloLeague(curElo) : null;
  const rkLeagueSvgHtml = curEloLeague && curEloLeague.svg ? curEloLeague.svg : buildRkShieldSvg(44);
  const rkLeagueName = curEloLeague ? curEloLeague.name : (curElo < 1000 ? "Бронзовий Гопліт" : "Срібний Стратег");
  const rkEloIcoSm = (rkHub && typeof rkHub.eloIconSvg === "function") ? rkHub.eloIconSvg(16) : buildRkShieldSvg(16);
  const rkDeckSummary = (rkHub && typeof rkHub.getDeckCards === "function" && typeof rkHub.getDeckSummary === "function")
    ? rkHub.getDeckSummary(rkHub.getDeckCards())
    : null;
  const rkDeckStatusText = rkDeckSummary
    ? `${rkDeckSummary.total}/10 карт · ${rkDeckSummary.points}/25 балів`
    : (Array.isArray(PROFILE.rankedDeck) && PROFILE.rankedDeck.length === 10
      ? `10/10 карт · Готова до бою`
      : `10/10 карт · Стартова колода`);
  const rkLadderIconHtml = buildRkLadderIconSvg();
  const rkDeckArtHtml = buildRkDeckArtSvg();

  root.innerHTML = `
    <!-- ВЕРХНЯ ІГРОВА ПАНЕЛЬ: ПРОФІЛЬ + ДОРОГА ОЛІМПУ + ЛОГО + ІНСТРУМЕНТИ -->
    <div class="fan-top-bar">
      <div class="hub-game-bar">
        <div class="hub-left-cluster">
          <button type="button" class="hub-prof-pill ${hubHasCustomBanner ? "has-custom-banner " + hubBanner.fxClass : ""}" id="btn-open-profile"
                  ${hubHasCustomBanner ? `style="--pb-bg:${hubBanner.bg};--pb-border:${hubBanner.border}"` : ""}
                  title="Відкрити Профіль, статистику та гардероб косметики">
            <span class="hpp-av-wrap">
              <span class="hpp-av">${window.uniquifySvgIds ? window.uniquifySvgIds(avSvg) : avSvg}</span>
              ${hubFrameSvg}
            </span>
            <span class="hpp-info">
              <b class="hpp-nick">${cxEscHtml(pNick)}</b>
              <small class="hpp-sub" ${hubTitleCol ? `style="color:${hubTitleCol} !important"` : ""}>${UI_IC.swords} ${PROFILE.wins} · ${cxEscHtml(rankTitle)}</small>
            </span>
          </button>

          <button type="button" class="trophy-pill ${unclaimedCnt > 0 ? "has-claim" : ""}" id="btn-open-glory"
                  style="--lg-col:${curLeague.color};--lg-glow:${curLeague.glow}"
                  title="Дорога Олімпу · ${curLeague.name}${unclaimedCnt > 0 ? ` (Доступно нагород: ${unclaimedCnt})` : ""}">
            <span class="tp-league-ico">${curLeague.icon()}</span>
            <span class="tp-body">
              <span class="tp-top">
                <b class="tp-val">${curTr}</b>
                <small class="tp-goal">${nextMile ? `/ ${goalTr}` : "MAX"}</small>
              </span>
              <span class="tp-bar"><i style="width:${tpPct}%"></i></span>
            </span>
            ${unclaimedCnt > 0 ? `<span class="tp-badge">${unclaimedCnt}</span>` : ""}
          </button>
        </div>

        <div class="bento-logo-wrap hub-brand-center">
          <h1 class="bento-logo">DCARD</h1>
        </div>

        <div class="hub-top-tools">
          <button type="button" class="hub-ico-btn lb-ico-btn" id="card-leaderboard" title="Зала Слави · Топ-50 гравців" aria-label="Зала Слави">
            ${UI_IC.trophy}<span class="hib-lbl">Топ</span>
          </button>
          <button type="button" class="hub-ico-btn elo-ladder-btn" id="btn-elo-ladder" title="Рейтинг гравців (ELO)" aria-label="Ладдер ELO">
            ${rkLadderIconHtml}<span class="hib-lbl">Ладдер</span>
          </button>
          <button type="button" class="hub-ico-btn codex-ico-btn" id="card-codex" title="Кодекс Артефактів (${CODEX_ENTRIES.length} записів)" aria-label="Кодекс">
            ${UI_IC.book}<span class="hib-lbl">Кодекс</span>
          </button>
          <button type="button" class="hub-ico-btn settings-ico-btn" id="card-settings" title="Налаштування гри" aria-label="Налаштування">
            ${UI_IC.gear}<span class="hib-lbl">Налаштування</span>
          </button>
        </div>
      </div>

      ${resultTitle ? `<div class="bento-res-banner">${resultTitle}</div>` : ""}
      ${hasActiveGame ? `
        <div class="bento-resume-bar">
          <span>${UI_IC.swords} Поточний бій на паузі</span>
          <button type="button" class="bento-resume-btn" id="btn-resume">${UI_IC.play} Продовжити</button>
        </div>
      ` : ""}
    </div>

    <!-- ЦЕНТРАЛЬНИЙ ЯРУС: 3 СЕКЦІЇ (РЕЙТИНГ · АРКАДИ · ІНШЕ) -->
    <div class="artifact-fan-stage menu-3sec-stage">
      <div class="fan-altar-glow" aria-hidden="true"></div>

      <div class="artifact-fan-hand menu-3sec-stack">
        <!-- СЕКЦІЯ 1: РЕЙТИНГ (2 ПРЕМІАЛЬНІ КАРТКИ 50/50) -->
        <section class="menu-sec sec-ranked" aria-label="Рейтинг">
          <div class="menu-sec-head">
            <span class="msh-line" aria-hidden="true"></span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-title">РЕЙТИНГ</span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-line" aria-hidden="true"></span>
          </div>

          <div class="rk-grid-2">
            <!-- КАРТКА 1: РЕЙТИНГ (САПФІРОВО-ПЛАТИНОВА) -->
            <div class="fan-artifact-card mode-card mc-ranked-play" id="card-ranked-play" role="button" tabindex="0" data-rot="0" data-dot-col="#60a5fa">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${rkEloIcoSm}</div>
              <div class="fac-corner-rune tr">ELO</div>
              <div class="sc-sheen"></div>

              <div class="fac-content rk-card-content">
                <div class="sc-badge rk-play-badge">${rkEloIcoSm} РЕЙТИНГОВИЙ СЕЗОН</div>

                <div class="rk-hero-row">
                  <div class="rk-league-emblem" id="rk-menu-league" style="--lg-c:${curEloLeague ? curEloLeague.color : "#94a3b8"}">${rkLeagueSvgHtml}<span>${cxEscHtml(rkLeagueName)}</span></div>
                  <div class="rk-hero-text">
                    <div class="fac-title rk-title">РЕЙТИНГ</div>
                    <div class="fac-divider rk-div"></div>
                    <div class="fac-desc rk-desc">Змагальний бій зібраною колодою за очки ELO та престиж ліги</div>
                  </div>
                </div>

                <div class="fac-bottom-controls rk-bottom-row">
                  <div class="rk-elo-pill" id="rk-menu-elo">${rkEloIcoSm}<span>${curElo} ELO</span></div>
                  <button type="button" class="showcase-cta-btn rk-play-cta" id="btn-ranked-play">${rkEloIcoSm} У РЕЙТИНГ</button>
                </div>
              </div>
            </div>

            <!-- КАРТКА 2: КОЛОДА (КОНСТРУКТОР 25 БАЛІВ) -->
            <div class="fan-artifact-card mode-card mc-ranked-deck" id="card-ranked-deck" role="button" tabindex="0" data-rot="0" data-dot-col="#93c5fd">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.scroll}</div>
              <div class="fac-corner-rune tr">25</div>
              <div class="sc-sheen"></div>

              <div class="fac-content rk-card-content">
                <div class="sc-badge rk-deck-badge">${UI_IC.scroll} КОНСТРУКТОР КОЛОДИ</div>

                <div class="rk-hero-row">
                  <div class="rk-deck-art">${rkDeckArtHtml}</div>
                  <div class="rk-hero-text">
                    <div class="fac-title rk-title">КОЛОДА</div>
                    <div class="fac-divider rk-div"></div>
                    <div class="fac-desc rk-desc">Збери 10 карт (6 шкоди · 3 хілу · 1 спец) у ліміт 25 балів енергії</div>
                  </div>
                </div>

                <div class="fac-bottom-controls rk-bottom-row">
                  <div class="rk-deck-pill" id="rk-menu-deck-status">${cxEscHtml(rkDeckStatusText)}</div>
                  <button type="button" class="showcase-cta-btn rk-deck-cta" id="btn-ranked-deck">${UI_IC.scroll} РЕДАГУВАТИ</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- СЕКЦІЯ 2: АРКАДИ (4 КАРТКИ В 1 РЯД НА ПК / 2×2 НА МОБІЛЬНИХ) -->
        <section class="menu-sec sec-arcades" aria-label="Аркади">
          <div class="menu-sec-head">
            <span class="msh-line" aria-hidden="true"></span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-title">АРКАДИ</span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-line" aria-hidden="true"></span>
          </div>

          <div class="arcade-grid-4">
            <!-- 1. ШВИДКА ДУЕЛЬ (РУБІНОВО-ЧЕРВОНА) -->
            <div class="fan-artifact-card mode-card ruby-artifact fan-p1" id="showcase-duel" data-rot="0" data-dot-col="#f43f5e">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.swords}</div>
              <div class="fac-corner-rune tr">I</div>
              ${battleBgParticles}

              <div class="fac-content">
                <div class="sc-badge ruby-badge">${UI_IC.swords} ШВИДКИЙ МАТЧ</div>

                <div class="fac-art-medallion ruby-emblem">
                  <div class="fac-ring-orbit"></div>
                  ${UI_IC.swords}
                </div>

                <div class="fac-title-block">
                  <div class="fac-title">ШВИДКА ДУЕЛЬ</div>
                  <div class="fac-divider ruby-div"></div>
                  <div class="fac-desc">Випадкова арена та збалансована колода за Бюджетом сили</div>
                </div>

                <div class="fac-bottom-controls">
                  <div class="player-seg ruby-seg" role="group" aria-label="Кількість гравців">
                    <button type="button" class="pseg-btn ${BENTO_PLAYERS === 2 ? "act" : ""}" data-pcount="2">
                      <b>2</b><span>Дуель</span>
                    </button>
                    <button type="button" class="pseg-btn ${BENTO_PLAYERS === 3 ? "act" : ""}" data-pcount="3">
                      <b>3</b><span>Трикутник</span>
                    </button>
                    <button type="button" class="pseg-btn ${BENTO_PLAYERS === 4 ? "act" : ""}" data-pcount="4">
                      <b>4</b><span>Коло</span>
                    </button>
                  </div>
                  <button type="button" class="showcase-cta-btn ruby-cta" id="btn-quick-fight">${UI_IC.swords} У БІЙ</button>
                </div>
              </div>
            </div>

            <!-- 2. ТУРНІР (ЗОЛОТИСТО-БУРШТИНОВА, 3 АБО 4 ГРАВЦІ) -->
            <div class="fan-artifact-card mode-card gold-artifact fan-p2" id="card-tour" role="button" tabindex="0" data-rot="0" data-dot-col="#f59e0b">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.crown}</div>
              <div class="fac-corner-rune tr">II</div>
              <div class="sc-sheen"></div>
              ${tourBgParticles}

              <div class="fac-content">
                <div class="sc-badge gold-badge">${UI_IC.crown} ЧЕМПІОНСЬКИЙ РЕЖИМ</div>

                <div class="fac-art-medallion gold-emblem">
                  <div class="fac-ring-orbit"></div>
                  ${UI_IC.trophy}
                </div>

                <div class="fac-title-block">
                  <div class="fac-title">ТУРНІР</div>
                  <div class="fac-divider gold-div"></div>
                  <div class="fac-desc">До 2 перемог · Нова арена щораунду · Дари Вівтаря · Фінал 1×1</div>
                </div>

                <div class="fac-bottom-controls">
                  <div class="player-seg gold-seg two-cols" role="group" aria-label="Учасників турніру">
                    <button type="button" class="pseg-btn ${BENTO_TOUR_PLAYERS === 3 ? "act" : ""}" data-tcount="3">
                      <b>3</b><span>гравці</span>
                    </button>
                    <button type="button" class="pseg-btn ${BENTO_TOUR_PLAYERS === 4 ? "act" : ""}" data-tcount="4">
                      <b>4</b><span>гравці</span>
                    </button>
                  </div>
                  <button type="button" class="showcase-cta-btn gold-cta" id="btn-tour-start">${UI_IC.crown} ПОЧАТИ ТУРНІР</button>
                </div>
              </div>
            </div>

            <!-- 3. ВИБІР МОЙР (ФІОЛЕТОВО-АМЕТИСТОВА, ОФЛАЙН 1×1 / 3 ГРАВЦІ) -->
            <div class="fan-artifact-card mode-card moirai-artifact fan-p3" id="card-moirai" role="button" tabindex="0" data-rot="0" data-dot-col="#a855f7">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.thread}</div>
              <div class="fac-corner-rune tr">III</div>
              <div class="sc-sheen"></div>
              ${moiraiBgParticles}

              <div class="fac-content">
                <div class="sc-badge moirai-badge">${UI_IC.thread} ПЕРЕХРЕСНИЙ ДРАФТ</div>

                <div class="fac-art-medallion moirai-emblem">
                  <div class="fac-ring-orbit"></div>
                  ${UI_IC.moiraiDraft}
                </div>

                <div class="fac-title-block">
                  <div class="fac-title">ВИБІР МОЙР</div>
                  <div class="fac-divider moirai-div"></div>
                  <div class="fac-desc">6 кроків · Обмін картами з суперником · Повна колода 10 карт (6+3+1)</div>
                </div>

                <div class="fac-bottom-controls">
                  <div class="player-seg moirai-seg two-cols" role="group" aria-label="Формат Вибору Мойр">
                    <button type="button" class="pseg-btn ${BENTO_MOIRAI_PLAYERS === 2 ? "act" : ""}" data-mcount="2">
                      <b>1×1</b><span>Дуель</span>
                    </button>
                    <button type="button" class="pseg-btn ${BENTO_MOIRAI_PLAYERS === 3 ? "act" : ""}" data-mcount="3">
                      <b>3</b><span>гравці</span>
                    </button>
                  </div>
                  <button type="button" class="showcase-cta-btn moirai-cta" id="btn-moirai-open">${UI_IC.thread} СПЛЕСТИ ДОЛЮ</button>
                </div>
              </div>
            </div>

            <!-- 4. ШЛЯХ АРЕН (ГЛИБОКИЙ САПФІРОВО-БІРЮЗОВИЙ) -->
            <div class="fan-artifact-card mode-card sapphire-artifact fan-p4" id="card-campaign" role="button" tabindex="0" data-rot="0" data-dot-col="#38bdf8">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.pillar}</div>
              <div class="fac-corner-rune tr">IV</div>
              <div class="sc-sheen"></div>
              ${sapphireBgParticles}

              <div class="fac-content">
                <div class="sc-badge sapphire-badge">${UI_IC.map} PvE-КАМПАНІЯ · ГЛАВИ I–III</div>

                <div class="fac-art-medallion sapphire-emblem">
                  <div class="fac-ring-orbit"></div>
                  ${UI_IC.pillar}
                </div>

                <div class="fac-title-block">
                  <div class="fac-title">ШЛЯХ АРЕН</div>
                  <div class="fac-divider sapphire-div"></div>
                  <div class="fac-desc">Поліс, Гіперборея &amp; Болото Гідри · 36 вузлів, боси й статусні битви</div>
                </div>

                <div class="fac-bottom-controls">
                  <div class="sapphire-perks-strip">
                    <span>${UI_IC.pillar} I: ${(PROFILE.campaignCleared || []).filter(x => x <= 10).length}/10</span>
                    <span>${UI_IC.snow} II: ${(PROFILE.campaign2Cleared || []).filter(x => x <= 10).length}/10</span>
                    <span>${UI_IC.flask} III: ${(PROFILE.campaign3Cleared || []).filter(x => x <= 10).length}/10</span>
                  </div>
                  <button type="button" class="showcase-cta-btn sapphire-cta" id="btn-campaign-open">${UI_IC.map} ВІДКРИТИ КАРТУ</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- СЕКЦІЯ 3: ІНШЕ (ОНЛАЙН ТА РИНОК) -->
        <section class="menu-sec sec-other" aria-label="Інше">
          <div class="menu-sec-head">
            <span class="msh-line" aria-hidden="true"></span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-title">ІНШЕ</span>
            <span class="msh-diamond" aria-hidden="true"></span>
            <span class="msh-line" aria-hidden="true"></span>
          </div>

          <div class="other-grid-2">
            <!-- 5. ОНЛАЙН (ЯСКРАВО-СМАРАГДОВА) -->
            <div class="fan-artifact-card mode-card online-artifact fan-p5" id="card-online-mode" role="button" tabindex="0" data-rot="0" data-dot-col="#10b981">
              <div class="fac-inner-frame"></div>
              <div class="fac-corner-rune tl">${UI_IC.globe}</div>
              <div class="fac-corner-rune tr">V</div>
              <div class="sc-sheen"></div>
              ${onlineBgParticles}

              <div class="fac-content">
                <div class="sc-badge online-badge">${UI_IC.globe} МУЛЬТИПЛЕЄР</div>

                <div class="fac-art-medallion online-emblem">
                  <div class="fac-ring-orbit"></div>
                  ${UI_IC.globe}
                </div>

                <div class="fac-title-block">
                  <div class="fac-title">ОНЛАЙН</div>
                  <div class="fac-divider online-div"></div>
                  <div class="fac-desc">Битви з реальними гравцями в реальному часі</div>
                </div>

                <div class="fac-bottom-controls">
                  <div class="online-perks-strip">
                    <span>${UI_IC.users} 2–6 гравців</span>
                    <span>${UI_IC.trophy} На кубки</span>
                  </div>
                  <button type="button" class="showcase-cta-btn online-cta" id="btn-online-open">${UI_IC.globe} ВІДКРИТИ ЛОБІ</button>
                </div>
              </div>
            </div>

            ${mktHub ? mktHub.buildMarketMenuCardHtml() : ""}
          </div>
        </section>
      </div>
    </div>
  `;

  bindMenuButtons();
  if (window.DCARD_RANKED && typeof window.DCARD_RANKED.refreshMenuBadges === "function") {
    window.DCARD_RANKED.refreshMenuBadges();
  }
}

function initModeRowSwipers() {
  const blocks = document.querySelectorAll("#bento-root .mode-row-block");
  blocks.forEach(block => {
    const row = block.querySelector(".artifact-fan-row");
    if (!row) return;
    const cards = Array.from(row.querySelectorAll(":scope > .fan-artifact-card"));
    const dotsWrap = block.querySelector(".mode-row-dots");
    const hint = block.querySelector(".mode-swipe-hint");
    const isMulti = cards.length > 1;

    block.classList.toggle("is-single-row", !isMulti);
    row.classList.toggle("is-single-row", !isMulti);
    if (hint) hint.style.display = isMulti ? "" : "none";
    if (!dotsWrap) return;

    if (!isMulti) {
      dotsWrap.innerHTML = "";
      dotsWrap.style.display = "none";
      return;
    }

    dotsWrap.style.display = "";
    dotsWrap.innerHTML = cards.map((card, idx) => {
      const col = card.getAttribute("data-dot-col") || "#facc15";
      const titleEl = card.querySelector(".fac-title");
      const label = titleEl ? titleEl.textContent.trim() : `Режим ${idx + 1}`;
      return `<button type="button" class="mode-dot${idx === 0 ? " act" : ""}" data-dot-idx="${idx}" style="--dot-col:${col}" aria-label="${label}" title="${label}"></button>`;
    }).join("");

    const dots = Array.from(dotsWrap.querySelectorAll(".mode-dot"));
    const setActiveDot = (activeIdx) => {
      dots.forEach((d, i) => d.classList.toggle("act", i === activeIdx));
    };

    const getPadLeft = () => {
      const cs = window.getComputedStyle(row);
      return parseFloat(cs.paddingLeft) || 0;
    };

    dots.forEach((dot, idx) => {
      dot.onclick = (ev) => {
        ev.stopPropagation();
        const card = cards[idx];
        if (!card) return;
        const padLeft = getPadLeft();
        row.scrollTo({ left: Math.max(0, card.offsetLeft - padLeft), behavior: "smooth" });
        setActiveDot(idx);
      };
    });

    let rafId = 0;
    const syncDots = () => {
      rafId = 0;
      if (!cards.length) return;
      const maxScroll = Math.max(0, row.scrollWidth - row.clientWidth);
      if (maxScroll > 4 && row.scrollLeft >= maxScroll - 8) {
        setActiveDot(cards.length - 1);
        return;
      }
      const padLeft = getPadLeft();
      const targetX = row.scrollLeft + padLeft;
      let bestIdx = 0;
      let bestDist = Infinity;
      cards.forEach((card, idx) => {
        const dist = Math.abs(card.offsetLeft - targetX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveDot(bestIdx);
    };

    row.addEventListener("scroll", () => {
      row.dataset.lastScroll = String(Date.now());
      if (!rafId) rafId = requestAnimationFrame(syncDots);
    }, { passive: true });

    syncDots();
  });
}

function wasRowRecentlySwiped(el) {
  const row = el && el.closest ? el.closest(".artifact-fan-row") : null;
  if (!row || !row.dataset.lastScroll) return false;
  return (Date.now() - Number(row.dataset.lastScroll)) < 160;
}

function bindMenuButtons() {
  // 3D-нахил і glare карток режимів обслуговує оптимізований RAF-модуль ui-fx.js
  initModeRowSwipers();

  const profBtn = $("btn-open-profile");
  if (profBtn) {
    profBtn.onclick = () => openProfileModal();
  }

  const gloryBtn = $("btn-open-glory");
  if (gloryBtn) {
    gloryBtn.onclick = () => openGloryModal();
  }
  const onlineBtn = $("card-online");
  if (onlineBtn) {
    onlineBtn.onclick = () => { if (window.DCARD_NET) DCARD_NET.openNetModal(); };
  }
  const lbBtn = $("card-leaderboard");
  if (lbBtn) {
    lbBtn.onclick = () => { if (window.DCARD_CLOUD) DCARD_CLOUD.openLeaderboardModal(); };
  }
  const eloLadderBtn = $("btn-elo-ladder");
  if (eloLadderBtn) {
    eloLadderBtn.onclick = (ev) => {
      ev.stopPropagation();
      if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.openEloLadderModal === "function") {
        window.DCARD_CLOUD.openEloLadderModal();
      }
    };
  }

  const openRankedSetup = () => {
    if (window.DCARD_RANKED && typeof window.DCARD_RANKED.openSetupModal === "function") {
      window.DCARD_RANKED.openSetupModal();
    }
  };
  const openRankedDeck = () => {
    if (window.DCARD_RANKED && typeof window.DCARD_RANKED.openDeckBuilder === "function") {
      window.DCARD_RANKED.openDeckBuilder();
    }
  };

  const rkPlayCard = $("card-ranked-play");
  if (rkPlayCard) {
    rkPlayCard.onclick = (ev) => {
      ev.stopPropagation();
      openRankedSetup();
    };
    rkPlayCard.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openRankedSetup();
      }
    };
  }
  const rkPlayBtn = $("btn-ranked-play");
  if (rkPlayBtn) {
    rkPlayBtn.onclick = (ev) => {
      ev.stopPropagation();
      openRankedSetup();
    };
  }

  const rkDeckCard = $("card-ranked-deck");
  if (rkDeckCard) {
    rkDeckCard.onclick = (ev) => {
      ev.stopPropagation();
      openRankedDeck();
    };
    rkDeckCard.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openRankedDeck();
      }
    };
  }
  const rkDeckBtn = $("btn-ranked-deck");
  if (rkDeckBtn) {
    rkDeckBtn.onclick = (ev) => {
      ev.stopPropagation();
      openRankedDeck();
    };
  }

  document.querySelectorAll("[data-pcount]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      BENTO_PLAYERS = parseInt(btn.getAttribute("data-pcount"), 10) || 2;
      document.querySelectorAll("[data-pcount]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  document.querySelectorAll("[data-tcount]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      BENTO_TOUR_PLAYERS = parseInt(btn.getAttribute("data-tcount"), 10) === 3 ? 3 : 4;
      document.querySelectorAll("[data-tcount]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  document.querySelectorAll("[data-mcount]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      BENTO_MOIRAI_PLAYERS = parseInt(btn.getAttribute("data-mcount"), 10) === 3 ? 3 : 2;
      document.querySelectorAll("[data-mcount]").forEach(b => b.classList.toggle("act", b === btn));
      snd("throw");
    };
  });

  const launchQuickDuel = () => {
    isPaused = false;
    TOUR = null;
    CAMPAIGN = null;
    start(BENTO_PLAYERS);
  };

  const quickBtn = $("btn-quick-fight");
  if (quickBtn) {
    quickBtn.onclick = (ev) => {
      ev.stopPropagation();
      launchQuickDuel();
    };
  }

  const launchTournament = () => {
    isPaused = false;
    CAMPAIGN = null;
    const kk = BENTO_TOUR_PLAYERS === 3 ? 3 : 4;
    const pName = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
    TOUR = { target: 2, wins: Array(kk).fill(0), round: 1, n: kk, names: [pName, "Тінь", "Кібер", "Лорд", "Вартовий", "Фантом"].slice(0, kk), finalists: null, stat: null, usedArenas: [], relics: Array.from({ length: kk }, () => []), rerollsLeft: 1, offeredRelics: null, selectedRelicId: null, botGrantedRound: 0 };
    start(kk);
  };

  const launchMoiraiDraft = () => {
    isPaused = false;
    TOUR = null;
    CAMPAIGN = null;
    if (window.DraftEngine) DraftEngine.startOffline(BENTO_MOIRAI_PLAYERS);
  };

  const tourCard = $("card-tour");
  if (tourCard) {
    tourCard.onclick = (ev) => {
      if (wasRowRecentlySwiped(tourCard)) return;
      if (ev.target && ev.target.closest && ev.target.closest("[data-tcount]")) return;
      ev.stopPropagation();
      launchTournament();
    };
  }
  const tourBtn = $("btn-tour-start");
  if (tourBtn) {
    tourBtn.onclick = (ev) => {
      if (wasRowRecentlySwiped(tourBtn)) return;
      ev.stopPropagation();
      launchTournament();
    };
  }

  const campCard = $("card-campaign");
  if (campCard) {
    campCard.onclick = (ev) => {
      if (wasRowRecentlySwiped(campCard)) return;
      ev.stopPropagation();
      openCampaignMap();
    };
  }
  const campBtn = $("btn-campaign-open");
  if (campBtn) {
    campBtn.onclick = (ev) => {
      if (wasRowRecentlySwiped(campBtn)) return;
      ev.stopPropagation();
      openCampaignMap();
    };
  }

  const moiraiCard = $("card-moirai");
  if (moiraiCard) {
    moiraiCard.onclick = (ev) => {
      if (wasRowRecentlySwiped(moiraiCard)) return;
      if (ev.target && ev.target.closest && ev.target.closest("[data-mcount]")) return;
      ev.stopPropagation();
      launchMoiraiDraft();
    };
  }
  const moiraiBtn = $("btn-moirai-open");
  if (moiraiBtn) {
    moiraiBtn.onclick = (ev) => {
      if (wasRowRecentlySwiped(moiraiBtn)) return;
      ev.stopPropagation();
      launchMoiraiDraft();
    };
  }

  const onlineModeCard = $("card-online-mode");
  if (onlineModeCard) {
    onlineModeCard.onclick = (ev) => {
      if (wasRowRecentlySwiped(onlineModeCard)) return;
      ev.stopPropagation();
      if (window.DCARD_NET) DCARD_NET.openNetModal();
    };
  }
  const onlineOpenBtn = $("btn-online-open");
  if (onlineOpenBtn) {
    onlineOpenBtn.onclick = (ev) => {
      if (wasRowRecentlySwiped(onlineOpenBtn)) return;
      ev.stopPropagation();
      if (window.DCARD_NET) DCARD_NET.openNetModal();
    };
  }

  const marketModeCard = $("card-market-mode");
  if (marketModeCard) {
    marketModeCard.onclick = (ev) => {
      if (wasRowRecentlySwiped(marketModeCard)) return;
      ev.stopPropagation();
      if (window.DCARD_MARKET) window.DCARD_MARKET.openMarketModal("cases");
    };
    marketModeCard.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (window.DCARD_MARKET) window.DCARD_MARKET.openMarketModal("cases");
      }
    };
  }
  const marketOpenBtn = $("btn-market-open");
  if (marketOpenBtn) {
    marketOpenBtn.onclick = (ev) => {
      if (wasRowRecentlySwiped(marketOpenBtn)) return;
      ev.stopPropagation();
      if (window.DCARD_MARKET) window.DCARD_MARKET.openMarketModal("cases");
    };
  }

  const codexCard = $("card-codex");
  if (codexCard) {
    codexCard.onclick = () => openCodex();
  }

  const settingsBtn = $("card-settings");
  if (settingsBtn) {
    settingsBtn.onclick = () => openSettings();
  }

  document.querySelectorAll("[data-players]").forEach(btn => {
    btn.onclick = () => {
      isPaused = false;
      const kk = parseInt(btn.getAttribute("data-players"), 10);
      const pName = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
      TOUR = btn.hasAttribute("data-tour") ? { target: 2, wins: Array(kk).fill(0), round: 1, n: kk, names: [pName, "Тінь", "Кібер", "Лорд"].slice(0, kk), finalists: null, stat: null, usedArenas: [], relics: Array.from({ length: kk }, () => []), rerollsLeft: 1, offeredRelics: null, selectedRelicId: null, botGrantedRound: 0 } : null;
      start(kk);
    };
  });

  document.querySelectorAll("[data-codex]").forEach(btn => {
    btn.onclick = () => openCodex();
  });

  const resBtn = $("btn-resume");
  if (resBtn) {
    resBtn.onclick = () => {
      isPaused = false;
      $("ov").style.display = "none";
    };
  }

  // Надійне делегування кліків на ПК та телефоні для всіх карток і кнопок меню
  const root = $("bento-root");
  if (root && !root.dataset.delegated) {
    root.dataset.delegated = "1";
    root.addEventListener("click", (ev) => {
      const target = ev.target && ev.target.closest ? ev.target : null;
      if (!target) return;
      if (target.closest("[data-pcount]") || target.closest("[data-tcount]") || target.closest("[data-mcount]") || target.closest(".mode-dot")) {
        return;
      }
      if (wasRowRecentlySwiped(target)) return;
      if (target.closest("#btn-elo-ladder")) {
        ev.preventDefault();
        if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.openEloLadderModal === "function") {
          window.DCARD_CLOUD.openEloLadderModal();
        }
      } else if (target.closest("#btn-ranked-play") || target.closest("#card-ranked-play")) {
        ev.preventDefault();
        openRankedSetup();
      } else if (target.closest("#btn-ranked-deck") || target.closest("#card-ranked-deck")) {
        ev.preventDefault();
        openRankedDeck();
      } else if (target.closest("#btn-moirai-open") || target.closest("#card-moirai")) {
        ev.preventDefault();
        launchMoiraiDraft();
      } else if (target.closest("#btn-online-open") || target.closest("#card-online-mode")) {
        ev.preventDefault();
        if (window.DCARD_NET) DCARD_NET.openNetModal();
      } else if (target.closest("#btn-campaign-open") || target.closest("#card-campaign")) {
        ev.preventDefault();
        openCampaignMap();
      } else if (target.closest("#btn-tour-start") || target.closest("#card-tour")) {
        ev.preventDefault();
        launchTournament();
      } else if (target.closest("#btn-quick-fight")) {
        ev.preventDefault();
        launchQuickDuel();
      } else if (target.closest("#btn-open-profile")) {
        ev.preventDefault();
        openProfileModal();
      } else if (target.closest("#card-codex")) {
        ev.preventDefault();
        openCodex();
      } else if (target.closest("#card-settings")) {
        ev.preventDefault();
        openSettings();
      }
    });
  }
}

let CX_CAT = "all";
let CX_RARITY = "all";
let CX_QUERY = "";
let CX_SEL_ARENA = "classic";
let CX_SEL_RULE = "goal";

function cxEscHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cxStripHtml(html) {
  return String(html || "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&rarr;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cxTransformTextNodes(html, fn) {
  const str = String(html || "");
  let out = "";
  let i = 0;
  while (i < str.length) {
    if (str[i] === "<") {
      if (str.slice(i, i + 4).toLowerCase() === "<svg") {
        const endSvg = str.toLowerCase().indexOf("</svg>", i);
        if (endSvg !== -1) {
          out += str.slice(i, endSvg + 6);
          i = endSvg + 6;
          continue;
        }
      }
      const endTag = str.indexOf(">", i);
      if (endTag !== -1) {
        out += str.slice(i, endTag + 1);
        i = endTag + 1;
        continue;
      }
    }
    const nextTag = str.indexOf("<", i);
    const textChunk = nextTag === -1 ? str.slice(i) : str.slice(i, nextTag);
    out += fn(textChunk);
    if (nextTag === -1) break;
    i = nextTag;
  }
  return out;
}

function cxFormatMetrics(html) {
  const re = /([+\-−]?\d+(?:[–-]\d+)?\s?(?:%|HP|бал(?:а|ів)?|кол(?:а|о)|хід|карт(?:и)?)|(?:≤|≥|>|<)\s?\d+\s?HP|∞)/g;
  return cxTransformTextNodes(html, chunk => chunk.replace(re, '<span class="cx-metric">$1</span>'));
}

function cxHighlight(html, q) {
  const query = (q || "").trim();
  if (!query) return html;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${escaped})`, "gi");
  return cxTransformTextNodes(html, chunk => chunk.replace(re, '<mark class="cx-hl">$1</mark>'));
}

function cxRenderRichText(html, q = "") {
  return cxHighlight(cxFormatMetrics(html), q);
}

function cxRenderArenaDetail(ar, q = "") {
  const det = ARENA_CODEX_DETAILS[ar.id] || { vibe: "", mech: ar.rule, strat: "" };
  const mechHtml = cxRenderRichText(det.mech || ar.rule || "", q);
  const vibeHtml = cxRenderRichText(det.vibe || "", q);
  const stratHtml = cxRenderRichText(det.strat || "", q);
  return `
    <div class="cx-md-detail-inner">
      <div class="cx-md-hero">
        <div class="cx-md-hero-ico">${ar.icon || ""}</div>
        <div class="cx-md-hero-meta">
          <div class="cx-md-hero-kicker">Бойова арена DCARD</div>
          <h3 class="cx-md-hero-title">${cxHighlight(cxEscHtml(ar.name), q)}</h3>
          <div class="cx-md-hero-tag">${cxHighlight(ar.shortRule || "", q)}</div>
        </div>
      </div>
      <div class="cx-md-blocks">
        <div class="cx-md-block">
          <div class="cx-md-block-hdr">${UI_IC.gear} <span>Механіка та модифікатори</span></div>
          <div class="cx-md-block-body">${mechHtml}</div>
        </div>
        ${det.vibe ? `
        <div class="cx-md-block">
          <div class="cx-md-block-hdr">${UI_IC.palette} <span>Атмосфера столу</span></div>
          <div class="cx-md-block-body">${vibeHtml}</div>
        </div>` : ""}
        ${det.strat ? `
        <div class="cx-md-block is-accent">
          <div class="cx-md-block-hdr">${UI_IC.compass} <span>Тактична порада</span></div>
          <div class="cx-md-block-body">${stratHtml}</div>
        </div>` : ""}
      </div>
    </div>
  `;
}

function renderCodexArenas(grid, q = "") {
  const list = ARENAS.filter(ar => {
    if (!q) return true;
    const det = ARENA_CODEX_DETAILS[ar.id] || {};
    const hay = cxStripHtml(`${ar.name} ${ar.shortRule} ${ar.rule} ${det.mech || ""} ${det.vibe || ""} ${det.strat || ""}`).toLowerCase();
    return hay.includes(q);
  });
  const cnt = $("cx-count");
  if (cnt) cnt.textContent = `Знайдено арен: ${list.length}`;
  if (!list.length) {
    grid.innerHTML = `<div class="cx-empty">Нічого не знайдено за запитом «${cxEscHtml(q)}»</div>`;
    return;
  }

  let selected = list.find(ar => ar.id === CX_SEL_ARENA);
  if (!selected) {
    selected = list[0];
    CX_SEL_ARENA = selected.id;
  }

  const layout = document.createElement("div");
  layout.className = "cx-md-layout cx-md-arenas";

  const nav = document.createElement("nav");
  nav.className = "cx-md-nav";
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Список арен");

  list.forEach(ar => {
    const idx = ARENAS.findIndex(x => x.id === ar.id);
    const num = String((idx >= 0 ? idx : 0) + 1).padStart(2, "0");
    const isAct = ar.id === selected.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cx-md-nav-btn" + (isAct ? " act" : "");
    btn.dataset.id = ar.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", isAct ? "true" : "false");
    btn.style.setProperty("--ac", ar.col);
    btn.innerHTML = `
      <span class="cx-md-num">${num}</span>
      <span class="cx-md-ico">${ar.icon || ""}</span>
      <span class="cx-md-nav-txt">
        <span class="cx-md-nav-title">${cxHighlight(cxEscHtml(ar.name), q)}</span>
        <span class="cx-md-nav-sub">${cxHighlight(ar.shortRule || "", q)}</span>
      </span>
    `;
    nav.appendChild(btn);
  });

  const detail = document.createElement("section");
  detail.className = "cx-md-detail";
  detail.setAttribute("role", "tabpanel");
  detail.style.setProperty("--ac", selected.col);
  detail.innerHTML = cxRenderArenaDetail(selected, q);

  nav.addEventListener("click", ev => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".cx-md-nav-btn") : null;
    if (!btn) return;
    const targetArena = list.find(a => a.id === btn.dataset.id);
    if (!targetArena) return;
    CX_SEL_ARENA = targetArena.id;
    nav.querySelectorAll(".cx-md-nav-btn").forEach(b => {
      const active = b === btn;
      b.classList.toggle("act", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    detail.style.setProperty("--ac", targetArena.col);
    detail.innerHTML = cxRenderArenaDetail(targetArena, q);
    if (window.innerWidth <= 768 && btn.scrollIntoView) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    snd("throw");
  });

  layout.append(nav, detail);
  grid.appendChild(layout);
}

function getCodexRulesSections() {
  return [
    {
      id: "goal",
      num: "01",
      shortTitle: "Ціль та параметри",
      title: "1. Ціль гри та базові параметри",
      badge: "База матчу · 100 HP",
      icon: UI_IC.trophy,
      accent: "#e8b84b",
      blocks: [
        { icon: UI_IC.heartGreen, label: "Стартове здоров'я", text: "Кожен гравець починає партію зі <b>100 HP</b> (максимум здоров'я також обмежений 100 HP)." },
        { icon: UI_IC.swords, label: "Умова перемоги", text: "Звести HP усіх суперників за столом до <b>0</b> і залишитися останнім вижившим." },
        { icon: UI_IC.crown, label: "Режими гри", text: "<b>Дуель</b> (2 гравці), <b>Трикутник</b> (3 гравці), <b>Коло</b> (4 гравці) та <b>Турнір</b> до 2 перемог (із фінальною дуеллю 1 на 1 при нічиїй за очками)." }
      ]
    },
    {
      id: "budget",
      num: "02",
      shortTitle: "Склад руки і Бюджет",
      title: "2. Склад руки та Бюджет Сили",
      badge: "10 карт · 19–21 бал",
      icon: UI_IC.card,
      accent: "#e8b84b",
      rarityCosts: [
        { name: "Зелена", cost: 1, col: "#3e9b5f" },
        { name: "Синя", cost: 2, col: "#3b82c4" },
        { name: "Фіолетова", cost: 3, col: "#9461c9" },
        { name: "Червона", cost: 4, col: "#c4453f" },
        { name: "Легендарна", cost: 5, col: "#e0b02c" }
      ],
      blocks: [
        { icon: UI_IC.card, label: "Формула 10 карт", text: "Кожна рука складається з <b>6 карт шкоди</b>, <b>3 карт здоров'я</b> та <b>1 унікальної спецкарти</b>." },
        { icon: UI_IC.scale, label: "Бюджет сили (19–21 бал)", text: "Кожна рідкість коштує від 1 до 5 балів (Зелена = 1, Синя = 2, Фіолетова = 3, Червона = 4, Легендарна = 5). Сума 9 базових карт завжди балансується в межах 19–21 бала." },
        { icon: UI_IC.bolt, label: "Поповнення колоди", text: "Коли у живого гравця закінчуються всі 10 карт (hand = 0), на початку його наступного ходу автоматично роздається нова десятка карт." }
      ]
    },
    {
      id: "duels",
      num: "03",
      shortTitle: "Дуелі та хід",
      title: "3. Кругові дуелі та пріоритет ходу",
      badge: "Порядок розіграшу",
      icon: UI_IC.swords,
      accent: "#e8b84b",
      blocks: [
        { icon: UI_IC.compass, label: "Ланцюжок дуелей", text: "Гра відбувається по колу. У своїй фазі ти атакуєш сусіда ліворуч (ходиш першим), а коли черга доходить до сусіда праворуч — він атакує тебе першим." },
        { icon: UI_IC.card, label: "Порядок розіграшу", text: "Перший гравець викладає карту закритою (видно лише тип сорочки: червона — атака, зелена — здоров'я, золота — спец), другий відповідає своєю картою, після чого обидві відкриваються." },
        { icon: UI_IC.bolt, label: "Смертельний удар", text: "Дія першого гравця застосовується першою. Якщо ти знизив HP захисника до 0 до його ходу — він вибуває і не встигає зіграти свою карту (крім перехоплення картами «Першого номера»)." }
      ]
    },
    {
      id: "first-priority",
      num: "04",
      shortTitle: "Перший номер",
      title: "4. Перший номер (Реактивні спецкарти)",
      badge: "5 реактивних карт · Пріоритет №1",
      icon: UI_IC.firstPriority,
      accent: "#38bdf8",
      blocks: [
        { icon: UI_IC.firstPriority, label: "Як працює пріоритет №1", text: "5 особливих спецкарт порушують стандартний порядок ходу — вони спрацьовують <b>миттєво під час удару атакуючого</b>, навіть якщо захисник виклав їх у слот захисту (до розрахунку шкоди й до власного кроку захисника)." }
      ],
      fpEntries: [
        { key: "s", tag: "Блок · 50% удар", text: "Миттєво перехоплює й блокує пряму атаку або отруту та б'є у відповідь на 50% базової сили (якщо ворог не атакував — на власному кроці дає +6 HP)." },
        { key: "m", tag: "Дзеркало · 100%", text: "Миттєво перехоплює вхідну атаку або отруту й дзеркально відбиває 100% шкоди назад у нападника." },
        { key: "i", tag: "Панцир · 60%", text: "Його «Крижаний панцир» спрацьовує першим номером — поглинає 60% шкоди й відбиває її кригою в нападника; а блок спецкарт ворога на 1 хід накладається вже на власному кроці захисника." },
        { key: "Ξ", tag: "Ухилення · 65%", text: "«Примарний крок» спрацьовує миттєво на вхідний удар — 65% шанс повністю ухилитися й контратакувати на −20 HP, або при провалі (35%) відновити +15 HP після удару, якщо захисник вижив." },
        { key: "Λ", tag: "Ослаблення · −65%", text: "Активується ще до початку кроків і миттєво ріже вхідну шкоду дуелі на −65%; повне очищення дебафів (+18 HP) та заміна найслабшої карти виконуються вже на власному кроці." }
      ],
      afterBlocks: [
        { icon: UI_IC.suitSpade, label: "Обмеження та контргра", text: "Заморозка або блок спецкарт вимикає реактивне спрацювання. Щити пробивають або знімають <b>Мйольнір</b>, <b>Длань Зевса</b>, <b>Піка Преферансу</b>, <b>Пробійник</b> (проти Егіди) та <b>Паща Цербера</b>.", isAccent: true }
      ]
    },
    {
      id: "buffs",
      num: "05",
      shortTitle: "Бафи",
      title: "5. Позитивні ефекти (Бафи)",
      badge: "Захист · Регенерація · Порятунок",
      icon: UI_IC.heartGreen,
      accent: "#34d399",
      blocks: [
        { icon: UI_IC.shield, label: "Панцир Черепахи (25%)", text: "Поглинає 25% шкоди від наступної вхідної атаки." },
        { icon: UI_IC.rose, label: "Шипи (35%)", text: "Діють на 2 вхідні удари — повертають 35% отриманої шкоди назад нападнику." },
        { icon: UI_IC.plus, label: "Відновлення (HoT)", text: "Лікує наприкінці кожного кола (Мирт, Лотос, Дар Гігеї, Мед Богів, Ікор богів, Чаша Геби)." },
        { icon: UI_IC.heart, label: "Блад (∞)", text: "Вічна регенерація +10 HP наприкінці кожного кола до кінця партії." },
        { icon: UI_IC.fire, label: "Імунітет до горіння (Кров Саламандри)", text: "Блокує накладання та шкоду статусу «Горіння» на 2 кола." },
        { icon: UI_IC.forest, label: "Коріння Життя (Дерево Життя)", text: "Пасивний порятунок 1 раз за партію — якщо HP падає до 0, герой виживає з 15 HP.", isAccent: true }
      ]
    },
    {
      id: "debuffs",
      num: "06",
      shortTitle: "Дебафи",
      title: "6. Негативні ефекти (Дебафи)",
      badge: "Контроль · Прокляття · DoT",
      icon: UI_IC.skull,
      accent: "#fb7185",
      blocks: [
        { icon: UI_IC.skull, label: "Отрута (DoT) та Горіння", text: "Знімають HP наприкінці кожного кола. Кілька отрут складаються між собою." },
        { icon: UI_IC.snow, label: "Крижаний Щит", text: "Накладає Крижаний панцир (отримуєш 40% вхідної шкоди, а 60% відбивається кригою у нападника) і заморожує спецкарту ворога на 1 хід." },
        { icon: UI_IC.hourglass, label: "Смола Аїда (Уповільнення)", text: "У наступній дуелі уповільнений гравець втрачає пріоритет і ходить другим, навіть якщо мав атакувати." },
        { icon: UI_IC.chain, label: "Кайдани Фантома та Прокляття Ереба", text: "Кайдани спалюють наступне зцілення гравця, а Прокляття Ереба обертає наступне лікування у пряму шкоду по ньому ж." },
        { icon: UI_IC.stone, label: "Око Медузи та Крижана голка", text: "Медуза блокує 1 карту в руці на 2 кола, а Крижана голка зменшує наступну атаку на −5 HP." },
        { icon: UI_IC.chalice, label: "Жертовна нитка (Жертовний Кубок)", text: "Відкладена шкода −8 HP цілі наприкінці поточного кола." }
      ]
    },
    {
      id: "shields",
      num: "07",
      shortTitle: "Щити та дзеркала",
      title: "7. Взаємодія щитів, дзеркал і очищення",
      badge: "Пріоритети захисту й зняття",
      icon: UI_IC.shield,
      accent: "#e8b84b",
      blocks: [
        { icon: UI_IC.shield, label: "Егіда (s)", text: "Блокує пряму атаку або отруту та б'є у відповідь на 50% базової сили (або дає +6 HP, якщо ворог не атакував)." },
        { icon: UI_IC.mirror, label: "Щит Персея (m)", text: "Повністю відбиває 100% шкоди або отрути назад в атакуючого." },
        { icon: UI_IC.suitSpade, label: "Пробиття та розсіювання", text: "Піка з Преферансу пробиває будь-який щит чи дзеркало, а Мйольнір (o) миттєво розсіює всі бафи цілі та знищує її захист." },
        { icon: UI_IC.sun, label: "Благословення Ра (n)", text: "Знімає <b>усі негативні ефекти</b> (включно з заморозкою та скам'янінням карт у руці), але не чіпає позитивні бафи.", isAccent: true }
      ]
    }
  ];
}

function cxRenderRuleDetail(sec, q = "") {
  const renderBlock = blk => `
    <div class="cx-md-block${blk.isAccent ? " is-accent" : ""}">
      <div class="cx-md-block-hdr">${blk.icon || ""} <span>${cxHighlight(cxEscHtml(blk.label), q)}</span></div>
      <div class="cx-md-block-body">${cxRenderRichText(blk.text, q)}</div>
    </div>
  `;

  const rarityHtml = Array.isArray(sec.rarityCosts)
    ? `<div class="cx-rarity-costs">${sec.rarityCosts.map(rc => `
        <span class="cx-rcost-pill" style="--rc:${rc.col}">
          <span class="cx-rcost-dot"></span>
          <span>${cxHighlight(cxEscHtml(rc.name), q)}</span>
          <span class="cx-metric">= ${rc.cost}</span>
        </span>
      `).join("")}</div>`
    : "";

  const fpHtml = Array.isArray(sec.fpEntries)
    ? `<div class="cx-fp-grid">${sec.fpEntries.map((fp, idx) => `
        <button type="button" class="cx-fp-card${idx === 0 ? " act" : ""}" data-fp="${cxEscHtml(fp.key)}">
          <div class="cx-fp-card-top">
            <span class="cx-fp-card-ico">${SVG_IC[fp.key] || ""}</span>
            <span class="cx-fp-card-name">${cxHighlight(cxEscHtml(`${NAMES[fp.key] || fp.key} (${fp.key})`), q)}</span>
            <span class="cx-fp-card-tag">${cxHighlight(cxEscHtml(fp.tag), q)}</span>
          </div>
          <div class="cx-fp-card-desc">${cxRenderRichText(fp.text, q)}</div>
        </button>
      `).join("")}</div>`
    : "";

  const blocksHtml = (sec.blocks || []).map(renderBlock).join("");
  const afterHtml = (sec.afterBlocks || []).map(renderBlock).join("");

  return `
    <div class="cx-md-detail-inner">
      <div class="cx-md-hero">
        <div class="cx-md-hero-ico">${sec.icon || ""}</div>
        <div class="cx-md-hero-meta">
          <div class="cx-md-hero-kicker">Правила DCARD · Розділ ${sec.num}</div>
          <h3 class="cx-md-hero-title">${cxHighlight(cxEscHtml(sec.title), q)}</h3>
          <div class="cx-md-hero-tag">${cxHighlight(cxEscHtml(sec.badge || ""), q)}</div>
        </div>
      </div>
      ${rarityHtml}
      <div class="cx-md-blocks">
        ${blocksHtml}
        ${fpHtml}
        ${afterHtml}
      </div>
    </div>
  `;
}

function renderCodexRules(grid, q = "") {
  const sections = getCodexRulesSections();
  const filtered = q
    ? sections.filter(s => {
        const parts = [
          s.title,
          s.shortTitle,
          s.badge || "",
          ...(s.blocks || []).map(b => `${b.label} ${b.text}`),
          ...(s.afterBlocks || []).map(b => `${b.label} ${b.text}`),
          ...(s.fpEntries || []).map(fp => `${NAMES[fp.key] || fp.key} ${fp.key} ${fp.tag} ${fp.text}`)
        ];
        return cxStripHtml(parts.join(" ")).toLowerCase().includes(q);
      })
    : sections;

  const cnt = $("cx-count");
  if (cnt) cnt.textContent = `Розділів правил: ${filtered.length}`;
  if (!filtered.length) {
    grid.innerHTML = `<div class="cx-empty">Нічого не знайдено за запитом «${cxEscHtml(q)}»</div>`;
    return;
  }

  let selected = filtered.find(s => s.id === CX_SEL_RULE);
  if (!selected) {
    selected = filtered[0];
    CX_SEL_RULE = selected.id;
  }

  const layout = document.createElement("div");
  layout.className = "cx-md-layout cx-md-rules";

  const nav = document.createElement("nav");
  nav.className = "cx-md-nav";
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Розділи правил");

  filtered.forEach(sec => {
    const isAct = sec.id === selected.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cx-md-nav-btn" + (isAct ? " act" : "");
    btn.dataset.id = sec.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", isAct ? "true" : "false");
    btn.style.setProperty("--ac", sec.accent || "#e8b84b");
    btn.innerHTML = `
      <span class="cx-md-num">${sec.num}</span>
      <span class="cx-md-ico">${sec.icon || ""}</span>
      <span class="cx-md-nav-txt">
        <span class="cx-md-nav-title">${cxHighlight(cxEscHtml(sec.shortTitle), q)}</span>
        <span class="cx-md-nav-sub">${cxHighlight(cxEscHtml(sec.badge || ""), q)}</span>
      </span>
    `;
    nav.appendChild(btn);
  });

  const detail = document.createElement("section");
  detail.className = "cx-md-detail";
  detail.setAttribute("role", "tabpanel");
  detail.style.setProperty("--ac", selected.accent || "#e8b84b");
  detail.innerHTML = cxRenderRuleDetail(selected, q);

  nav.addEventListener("click", ev => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".cx-md-nav-btn") : null;
    if (!btn) return;
    const targetSec = filtered.find(s => s.id === btn.dataset.id);
    if (!targetSec) return;
    CX_SEL_RULE = targetSec.id;
    nav.querySelectorAll(".cx-md-nav-btn").forEach(b => {
      const active = b === btn;
      b.classList.toggle("act", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    detail.style.setProperty("--ac", targetSec.accent || "#e8b84b");
    detail.innerHTML = cxRenderRuleDetail(targetSec, q);
    if (window.innerWidth <= 768 && btn.scrollIntoView) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    snd("throw");
  });

  detail.addEventListener("click", ev => {
    const fpBtn = ev.target && ev.target.closest ? ev.target.closest(".cx-fp-card") : null;
    if (!fpBtn) return;
    detail.querySelectorAll(".cx-fp-card").forEach(c => c.classList.toggle("act", c === fpBtn));
    snd("throw");
  });

  layout.append(nav, detail);
  grid.appendChild(layout);
}

function renderCodex(filter = CX_CAT) {
  CX_CAT = filter;
  const grid = $("cx-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const q = (CX_QUERY || "").trim().toLowerCase();

  const isMd = filter === "arenas" || filter === "rules";
  grid.classList.toggle("cx-md-mode", isMd);
  if (isMd && $("cx-top-btn")) $("cx-top-btn").classList.remove("show");

  const rBar = $("cx-rarity-bar");
  const isCardTab = !isMd;
  if (rBar) rBar.style.display = isCardTab ? "flex" : "none";

  if (filter === "arenas") { renderCodexArenas(grid, q); return; }
  if (filter === "rules") { renderCodexRules(grid, q); return; }

  const savedArena = CUR_ARENA;
  CUR_ARENA = null;

  const items = CODEX_ENTRIES
    .filter(it => filter === "all" ? true : it.cat === filter)
    .filter(it => CX_RARITY === "all" ? true : String(it.r) === String(CX_RARITY))
    .filter(it => {
      if (!q) return true;
      const c = { t: it.t, r: it.r };
      const v = val(c, 100);
      const nm = cardName(c) || "";
      const ds = DESC[c.t] ? DESC[c.t](c, v) : "";
      const tacArr = CODEX_TACTICS[c.t];
      const tac = Array.isArray(tacArr) ? (tacArr[c.r] || tacArr[0] || "") : "";
      const fpKw = (typeof isFirstPrioritySpec === "function" && isFirstPrioritySpec(c.t)) ? " перший номер реактивна пріоритет №1" : "";
      return `${nm} ${R[it.r].n} ${it.tier} ${ds} ${tac}${fpKw}`.toLowerCase().includes(q);
    })
    .sort((a, b) => a.r - b.r);

  const cnt = $("cx-count");
  if (cnt) cnt.textContent = `Карт: ${items.length}`;

  if (!items.length) {
    CUR_ARENA = savedArena;
    grid.innerHTML = `<div class="cx-empty">За твоїм фільтром карт не знайдено</div>`;
    return;
  }

  const raritySub = [
    "1 бал у бюджеті сили · Базові інструменти та стабільний старт",
    "2 бали у бюджеті сили · Тактичні модифікатори, контроль і бонуси",
    "3 бали у бюджеті сили · Епічні артефакти та базова група спецкарт",
    "4 бали у бюджеті сили · Міфічні руйнівні карти, прокляття та бафи",
    "5 балів або позабюджетний бонус · Наймогутніші реліквії Олімпу"
  ];

  let lastRarity = -1;
  items.forEach(it => {
    if (it.r !== lastRarity) {
      lastRarity = it.r;
      const hdr = document.createElement("div");
      hdr.className = "cx-sec-hdr";
      hdr.style.setProperty("--rc", R[it.r].c);
      hdr.innerHTML = `
        <div class="cx-sec-title"><span class="cx-sec-dot"></span>Рідкість ${it.r + 1}/5: ${R[it.r].n}</div>
        <div class="cx-sec-meta">${raritySub[it.r]}</div>
      `;
      grid.appendChild(hdr);
    }

    const c = { t: it.t, r: it.r };
    const sp = isSp(c.t);
    const col = sp ? "#f59e0b" : R[c.r].c;
    const badgeTxt = sp ? "СПЕЦ · Артефакт" : R[c.r].n;
    const catTxt = sp ? `${UI_IC.bolt} Спецкарта` : it.cat === "dmg" ? `${UI_IC.swords} Атака` : `${UI_IC.heartGreen} Здоров'я`;
    const v = val(c, 100);
    const rawLabel = cardLabel(c, 100);
    const descHtml = DESC[c.t] ? DESC[c.t](c, v) : "";

    const tacArr = CODEX_TACTICS[c.t];
    const tacTxt = Array.isArray(tacArr) ? (tacArr[c.r] || tacArr[0]) : "";

    const row = document.createElement("div");
    row.className = "cx-item";
    row.style.setProperty("--rc", col);

    const card = document.createElement("div");
    card.className = "card r" + c.r + " t" + ("kboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(c.t) ? "d" : HEAL_CARDS.includes(c.t) ? "h" : BASE[c.t] || c.t) + ("kbrovncN9ξωΩΨΠЄҐΧчшщ".includes(c.t) ? " leg leg-" + c.t : "") + (c.t === "0" ? " midas-card" : "") + (sp ? " spec" : "") + (c.t === "i" ? " ice" : "");
    card.style.setProperty("--c", col);
    card.innerHTML = buildCardInnerHtml(c, 100, false, sp);

    const isFp = typeof isFirstPrioritySpec === "function" && isFirstPrioritySpec(c.t);
    const meta = document.createElement("div");
    meta.className = "cx-meta";
    meta.innerHTML = `
      <div class="cx-meta-top">
        <span class="cx-name">${cardName(c)}</span>
        <span class="cx-badge" style="--rc:${col}">${badgeTxt}</span>
      </div>
      <div class="cx-stats">
        <span class="cx-stat-pill">${catTxt}</span>
        <span class="cx-stat-pill hi">${it.tier}</span>
        ${isFp ? `<span class="cx-stat-pill fp">${UI_IC.firstPriority} Перший номер</span>` : ""}
      </div>
      ${isFp ? `<div class="cx-fp-note">${UI_IC.firstPriority} <span><b>Пріоритет №1 (реактивна):</b> перехоплює атаку ворога миттєво, навіть зі слота захисту — ще до власного ходу.</span></div>` : ""}
      <div class="cx-desc">${descHtml}</div>
      ${tacTxt ? `<div class="cx-tac">${UI_IC.bulb} ${tacTxt}</div>` : ""}
    `;
    row.append(card, meta);
    grid.appendChild(row);
  });

  CUR_ARENA = savedArena;
}

function openCodex() {
  const ov = $("codex-ov");
  if (!ov) return;
  CX_CAT = "all";
  CX_RARITY = "all";
  CX_QUERY = "";
  CX_SEL_ARENA = "classic";
  CX_SEL_RULE = "goal";
  const inp = $("cx-search");
  if (inp) inp.value = "";
  const clr = $("cx-search-clear");
  if (clr) clr.style.display = "none";
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  document.querySelectorAll("#cx-tabs .cx-tab").forEach(t => t.classList.toggle("act", t.dataset.cat === "all"));
  document.querySelectorAll("#cx-rarity-bar .cx-rpill").forEach(p => p.classList.toggle("act", p.dataset.r === "all"));
  renderCodex("all");
  snd("swap");
}

(function initCodexEvents() {
  const closeBtn = $("cx-close");
  if (closeBtn) closeBtn.onclick = () => {
    const ov = $("codex-ov");
    if (ov) { ov.classList.remove("open"); ov.setAttribute("aria-hidden", "true"); }
    snd("throw");
  };
  const tabs = $("cx-tabs");
  if (tabs) tabs.onclick = ev => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".cx-tab") : null;
    if (!btn) return;
    tabs.querySelectorAll(".cx-tab").forEach(x => x.classList.remove("act"));
    btn.classList.add("act");
    renderCodex(btn.dataset.cat || "all");
    if ($("cx-grid")) $("cx-grid").scrollTop = 0;
    snd("throw");
  };
  const rBar = $("cx-rarity-bar");
  if (rBar) rBar.onclick = ev => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".cx-rpill") : null;
    if (!btn) return;
    CX_RARITY = btn.dataset.r || "all";
    rBar.querySelectorAll(".cx-rpill").forEach(x => x.classList.toggle("act", x === btn));
    renderCodex(CX_CAT);
    snd("throw");
  };
  const inp = $("cx-search");
  const clr = $("cx-search-clear");
  if (inp) {
    inp.oninput = () => {
      CX_QUERY = inp.value || "";
      CX_SEL_ARENA = "";
      CX_SEL_RULE = "";
      if (clr) clr.style.display = CX_QUERY ? "flex" : "none";
      renderCodex(CX_CAT);
    };
  }
  if (clr) {
    clr.onclick = () => {
      CX_QUERY = "";
      CX_SEL_ARENA = "classic";
      CX_SEL_RULE = "goal";
      if (inp) { inp.value = ""; inp.focus(); }
      clr.style.display = "none";
      renderCodex(CX_CAT);
    };
  }
  const grid = $("cx-grid");
  const topBtn = $("cx-top-btn");
  if (grid && topBtn) {
    grid.addEventListener("scroll", () => {
      topBtn.classList.toggle("show", !grid.classList.contains("cx-md-mode") && grid.scrollTop > 260);
    }, { passive: true });
    topBtn.onclick = () => {
      grid.scrollTo({ top: 0, behavior: "smooth" });
      snd("throw");
    };
  }
})();

function setMatchPaused(val) {
  isPaused = !!val;
}
window.setMatchPaused = setMatchPaused;

function isActiveBattleState() {
  return Array.isArray(P) && P.length > 0 && alive().length > 1;
}
window.isActiveBattleState = isActiveBattleState;

function abortMatchToMenu() {
  gameId++;
  isPaused = false;
  res = null;
  P = [];
  TOUR = null;
  if (typeof clearOnlineTourTimer === "function") clearOnlineTourTimer();
  CAMPAIGN = null;
  RANKED_MODE = false;
  RANKED_OPP_ELO = 1000;
  window._ACTIVE_DRAFT_MATCH = false;
  window._ACTIVE_ONLINE_RANKED = null;
  window._ACTIVE_ONLINE_MODE = null;
  CU = { a: -1, d: -1 };
  arrowKey = "";
  REFORGE_MODE = false;
  tourElimPromptShown = false;
  earlyElimSettled = false;
  earlyElimSummary = null;
  setTourSpectating(false);

  if (window.MatchCleanup) {
    MatchCleanup.destroyAll({ keepOnlineRoom: false, keepArenaDom: false });
  } else {
    clearTurnTimer();
    hideEndOverlays();
    if (window.DraftEngine) DraftEngine.cleanup(true);
    if (window.DCARD_NET && window.NET && window.NET.active) DCARD_NET.leaveRoom(true);
  }

  const seatsEl = $("seats");
  if (seatsEl) seatsEl.innerHTML = "";
  const handEl = $("hand");
  if (handEl) {
    handEl.innerHTML = "";
    handEl.className = "off";
    handEl._handSig = "";
  }
  const logEl = $("log");
  if (logEl) { logEl.innerHTML = ""; logEl.classList.remove("open"); }
  _logOpen = false;
  LOGH.length = 0;
  setRoundCounter(0);

  $("ov").style.display = "flex";
  renderBentoHub("");
  if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
}
window.abortMatchToMenu = abortMatchToMenu;

function showMenu() {
  if (window.ExitGuard && ExitGuard.isActive()) {
    ExitGuard.openPause();
    return;
  }
  isPaused = true;
  $("ov").style.display = "flex";
  renderBentoHub("");
  if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
}
window.showMenu = showMenu;

if ($("btn-pause")) $("btn-pause").onclick = () => {
  if (window.ExitGuard) ExitGuard.openPause();
  else showMenu();
};
$("btn-menu").onclick = showMenu;
if ($("btn-tour-skip")) $("btn-tour-skip").onclick = () => {
  if (window.NET && NET.active && window.DCARD_NET && typeof DCARD_NET.returnToRoomLobby === "function") {
    exitOnlineBattleToRoomLobby(true);
    return;
  }
  if (TOUR) {
    if (isPlayerDefinitivelyEliminatedFromTour()) {
      exitDefinitivelyEliminatedTour();
    } else {
      exitTourRoundEarly();
    }
    return;
  }
  // Швидкий бій 3+ у режимі глядача -> вихід у лобі/меню
  exitSpectatorToMenu();
};
if ($("btn-log-toggle")) $("btn-log-toggle").onclick = (ev) => { ev.stopPropagation(); toggleBattleLog(); snd("throw"); };
document.addEventListener("keydown", ev => {
 if ((ev.key === "l" || ev.key === "L" || ev.key === "д" || ev.key === "Д") && document.body.classList.contains("in-active-match") && !ev.target.closest("input, textarea")) {
  toggleBattleLog();
 }
});
if ($("top-codex")) $("top-codex").onclick = () => openCodex();
if ($("top-settings")) $("top-settings").onclick = () => openSettings();
$("btn-mute").onclick = () => { const v = $("vp"); v.style.display = v.style.display === "none" ? "flex" : "none"; };
$("vm").oninput = () => { SETTINGS.vm = parseInt($("vm").value, 10) || 0; saveSettings(); applySettings(); };
$("vs").oninput = () => { SETTINGS.vs = parseInt($("vs").value, 10) || 0; saveSettings(); applySettings(); };
$("vmute").onclick = () => { SETTINGS.mute = !SETTINGS.mute; saveSettings(); applySettings(); };
applySettings();
renderBentoHub();

function start(k, onlineCfg = null, draftCfg = null, rankedCfg = null) {
 gameId++;
 const myGame = gameId;
 if (typeof clearOnlineTourTimer === "function") clearOnlineTourTimer();
 // Жорстко очищаємо всі попередні таймери, RAF, VFX та слухачі перед новим боєм
 if (window.MatchCleanup) {
   MatchCleanup.destroyAll({ keepOnlineRoom: !!onlineCfg, keepArenaDom: true, keepDraft: false });
 }
 const handElInit = $("hand");
 if (handElInit) handElInit._handSig = "";
 MATCH_ELIM_ORDER = [];
 RANKED_MODE = !!rankedCfg;
 RANKED_OPP_ELO = rankedCfg ? Math.max(100, Math.round(Number(rankedCfg.oppAvgElo) || 1000)) : 1000;
 window._ACTIVE_DRAFT_MATCH = !!(draftCfg || (onlineCfg && onlineCfg.isDraft));
 window._ACTIVE_ONLINE_RANKED = onlineCfg ? !!onlineCfg.ranked : null;
 window._ACTIVE_ONLINE_MODE = onlineCfg ? (onlineCfg.gameMode || "duel") : null;
 n = k; ptr = rnd(n); turn = 1; res = null; P = []; isPaused = false;
 tourElimPromptShown = false; earlyElimSettled = false; earlyElimSummary = null; setTourSpectating(false); hideEndOverlays();
 clearTurnTimer(); LOGH.length = 0; _logOpen = false; if ($("log")) $("log").classList.remove("open"); renderLog(); setRoundCounter(1);
 availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
 const botNames = ["Тінь", "Кібер", "Лорд", "Вартовий", "Фантом"];
 const myNick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
 const allNames = [myNick, ...botNames];
 const roster = (TOUR && TOUR.finalists && TOUR.finalists.length === 2)
 ? TOUR.finalists
 : Array.from({ length: k }, (_, i) => i);
 n = roster.length;
 ptr = rnd(n);

 const campNodesArr = CAMPAIGN
   ? (CAMPAIGN.chapter === 3 && typeof CAMPAIGN_CHAPTER_3 !== "undefined"
       ? CAMPAIGN_CHAPTER_3
       : CAMPAIGN.chapter === 2 && typeof CAMPAIGN_CHAPTER_2 !== "undefined"
       ? CAMPAIGN_CHAPTER_2
       : CAMPAIGN_CHAPTER_1)
   : null;
 const campNode = (CAMPAIGN && campNodesArr)
   ? (campNodesArr.find(x => x.lvl === CAMPAIGN.lvl) || campNodesArr[0])
   : null;

 let chosenArena;
 if (onlineCfg) {
   CAMPAIGN = null;
   if (onlineCfg.gameMode === "tournament" && onlineCfg.tournament) {
     const td = onlineCfg.tournament;
     const tPlayers = td.players || [];
     const nTot = tPlayers.length || onlineCfg.players.length;
     const myUid = (window.DCARD_FB && DCARD_FB.uid) || "";
     const myTIdx = Math.max(0, tPlayers.findIndex(tp => tp.uid === myUid));
     const prevStat = (TOUR && TOUR.online && TOUR.tourId === td.tourId && Array.isArray(TOUR.stat) && TOUR.stat.length === nTot)
       ? TOUR.stat.map(s => Object.assign({ dmg: 0, heal: 0, big: 0, specs: 0 }, s))
       : (Array.isArray(td.stat) && td.stat.length === nTot
         ? td.stat.map(s => Object.assign({ dmg: 0, heal: 0, big: 0, specs: 0 }, s))
         : Array.from({ length: nTot }, () => ({ dmg: 0, heal: 0, big: 0, specs: 0 })));
     TOUR = {
       online: true,
       roomId: onlineCfg.roomId,
       tourId: td.tourId,
       target: Number(td.target) || 2,
       round: Number(td.round) || 1,
       n: nTot,
       myTourIdx: myTIdx,
       ranked: !!td.ranked,
       players: tPlayers,
       names: tPlayers.map(tp => tp.name || "Гравець"),
       wins: Array.from({ length: nTot }, (_, idx) => Number((td.wins && td.wins[idx]) || 0)),
       relics: Array.from({ length: nTot }, (_, idx) => Array.isArray(td.relics && td.relics[idx]) ? td.relics[idx].slice() : []),
       usedArenas: Array.isArray(td.usedArenas) ? td.usedArenas.slice() : [],
       finalists: (Array.isArray(td.finalists) && td.finalists.length === 2) ? td.finalists.slice() : null,
       phase: "playing",
       champIdx: -1,
       relicOffers: {},
       relicPicks: {},
       intermissionEndsAt: 0,
       rerollsLeft: 0,
       stat: prevStat
     };
   } else {
     TOUR = null;
   }
   chosenArena = ARENAS.find(a => a.id === onlineCfg.arenaId) || ARENAS[0];
 } else if (draftCfg) {
   TOUR = null;
   CAMPAIGN = null;
   chosenArena = ARENAS.find(a => a.id === draftCfg.arenaId) || ARENAS[0];
 } else if (campNode) {
   if (CAMPAIGN && CAMPAIGN.chapter === 3) {
     const swBase = ARENAS.find(a => a.id === "swamp") || ARENAS[3] || ARENAS[0];
     chosenArena = Object.assign({}, swBase, {
       durBonus: 1,
       statusEffectWeightBoost: true,
       shortRule: `${UI_IC.skull} Токсичні випари: частіше карти ефектів · Ефекти +1 коло`,
       rule: campNode.bossPassive
         ? `Токсичні випари (частіше випадають карти ефектів) · Ефекти +1 коло · ${campNode.bossPassive.desc}`
         : "Токсичні випари: частіше випадають карти ефектів · Усі періодичні ефекти діють на +1 коло довше · Старт +10 HP регенерації"
     });
   } else if (CAMPAIGN && CAMPAIGN.chapter === 2) {
     const pfBase = ARENAS.find(a => a.id === "permafrost") || ARENAS[1] || ARENAS[0];
     chosenArena = Object.assign({}, pfBase, {
       healMult: 0.75,
       shortRule: `${UI_IC.snow} Хіл −25% · Крижаний вітер${campNode.bossPassive ? " · Порив Борея" : ""}`,
       rule: campNode.bossPassive
         ? `Усе лікування ослаблене на 25% · ${campNode.bossPassive.desc}`
         : "Усе відновлення здоров'я ослаблене на 25% · Засніжений стіл та крижаний вітер Гіпербореї"
     });
   } else {
     chosenArena = ARENAS.find(a => a.id === "classic") || ARENAS[0];
   }
 } else if (TOUR) {
   if (!Array.isArray(TOUR.usedArenas)) TOUR.usedArenas = [];
   let pool = ARENAS.filter(a => !TOUR.usedArenas.includes(a.id));
   if (!pool.length) {
     const lastId = TOUR.usedArenas[TOUR.usedArenas.length - 1];
     TOUR.usedArenas = lastId ? [lastId] : [];
     pool = ARENAS.filter(a => a.id !== lastId);
   }
   chosenArena = pool[rnd(pool.length)];
   TOUR.usedArenas.push(chosenArena.id);
 } else if (rankedCfg) {
   TOUR = null;
   CAMPAIGN = null;
   const rkArenaPool = ARENAS.filter(a => a.id !== "mirror" && a.id !== "pantheon");
   chosenArena = rkArenaPool.length ? rkArenaPool[rnd(rkArenaPool.length)] : ARENAS[0];
 } else {
   chosenArena = ARENAS[rnd(ARENAS.length)];
 }

 const mirrorMasterStart = (!onlineCfg && !draftCfg && !rankedCfg && chosenArena.id === "mirror") ? dealPool(0, chosenArena) : null;
 if (onlineCfg) {
   n = onlineCfg.players.length;
   const myS = onlineCfg.mySeat || 0;
   const isSpec = !!onlineCfg.isSpectator;
   ptr = (onlineCfg.startPtr - myS + n) % n;
   for (let i = 0; i < n; i++) {
     const cSeat = (myS + i) % n;
     const op = onlineCfg.players[cSeat];
     const avById = (op && typeof op.avatarId === "string") ? AVATARS.findIndex(a => a.id === op.avatarId) : -1;
     const cIdx = avById >= 0 ? avById : Math.max(0, Math.min(AVATARS.length - 1, Number(op.crestIdx) || 0));
     const bnById = (op && typeof op.bannerId === "string") ? PL_BANNERS.findIndex(b => b.id === op.bannerId) : -1;
     const bIdx = bnById >= 0 ? bnById : Math.max(0, Math.min(PL_BANNERS.length - 1, Number(op.bannerIdx) || 0));
     const bnObj = PL_BANNERS[bIdx] || PL_BANNERS[0];
     const netShMeta = resolveShieldMeta(bnObj);
     const gIdx = (typeof op.globalTourIdx === "number") ? op.globalTourIdx : cSeat;
     const staminaCount = (TOUR && Array.isArray(TOUR.relics?.[gIdx])) ? TOUR.relics[gIdx].filter(id => id === "amulet_stamina").length : 0;
     const hasBloodAltar = !!(TOUR && TOUR.relics?.[gIdx]?.includes("blood_altar"));
     const hasHermes = !!(TOUR && TOUR.relics?.[gIdx]?.includes("trap_hermes"));
     let maxHpVal = 100;
     if (staminaCount > 0) maxHpVal += 15 * staminaCount;
     const startHpVal = hasBloodAltar ? Math.max(1, maxHpVal - 25) : maxHpVal;
     P.push({
       uid: op.uid || "",
       name: op.name || `Гравець ${cSeat + 1}`,
       tourIdx: isSpec ? (i + 1) : i,
       globalTourIdx: gIdx,
       netSeat: op.netSeat ?? cSeat,
       isBot: !!op.isBot,
       crestIdx: cIdx,
       bannerIdx: bIdx,
       bannerId: (bnObj && bnObj.id) || "obsidian",
       hasCustomShield: !!((netShMeta && netShMeta.colors) || (bnObj && bnObj.shieldColors)),
       shieldShape: (netShMeta && netShMeta.shape) || "",
       shieldFx: (netShMeta && netShMeta.fxClass) || "",
       avatarFrame: op.avatarFrame || "none",
       cardBack: getPlayerCardBackId(),
       ownerCardBack: (typeof op.cardBack === "string" && op.cardBack) ? op.cardBack : "classic",
       hp: startHpVal,
       maxHp: maxHpVal,
       relicShield: hasHermes ? 15 : 0,
       tempShield: 0,
       delayedHeal: 0,
       healsPlayedCount: 0,
       forestMossPending: 0,
       valkyrieBuff: 0,
       stoneSkinRounds: 0,
       dragonBloodActive: 0,
       eternalYouthBonus: 0,
       echoUsed: false,
       hand: JSON.parse(JSON.stringify(op.hand || [])),
             fx: [],
       alive: true,
       frost: 0,
       reforgeLeft: chosenArena.id === "forge" ? 1 : 0,
       tookPrevDmg: false,
       disorient: 0,
       dsAge: 0,
       boreasCut: 0,
       sisReturned: false,
       healedInMatch: false,
       lastHeal: 0,
       attackedThisRound: false,
       burnImmune: 0,
       lifeRoot: 0,
       lifeRootUsed: false,
       timeWarp: 0,
       forgeBuff: 0,
       iceArmor: 0,
       specFreeze: 0,
       hermesShadow: 0,
       lastRoundAction: null,
       fortuneBonus: 0,
       fortuneKeep: 0,
       roundHealAmt: 0,
       healedCardThisRound: false,
       curRoundDmgTaken: 0,
       lastRoundDmgTaken: 0,
       cardsPlayedCount: 0,
       labyrinth: 0
     });
   }
 } else {
 for (let i = 0; i < n; i++) {
 const tidx = roster[i];
 let startHand;
 if (rankedCfg && Array.isArray(rankedCfg.decks) && Array.isArray(rankedCfg.decks[i])) {
   startHand = rankedCfg.decks[i].map(c => ({ t: c.t, r: Math.max(0, Math.min(4, Number(c.r) || 0)), sp: !!(c.sp || isSp(c.t)) }));
 } else if (draftCfg && Array.isArray(draftCfg.decks) && Array.isArray(draftCfg.decks[i])) {
   startHand = JSON.parse(JSON.stringify(draftCfg.decks[i]));
 } else if (campNode && tidx === 1) {
   startHand = (CAMPAIGN && CAMPAIGN.chapter === 3)
     ? buildCampaignChapter3EnemyDeck(campNode)
     : JSON.parse(JSON.stringify(campNode.deck));
 } else if (campNode && tidx === 0) {
   startHand = buildCampaignPlayerDeck(campNode.lvl, CAMPAIGN ? CAMPAIGN.chapter : 1);
 } else if (mirrorMasterStart) {
   startHand = JSON.parse(JSON.stringify(mirrorMasterStart));
 } else {
   startHand = dealPool(i, chosenArena);
 }
 // Алхімічний Тигель: 2 випадкові зелені карти стають Фіолетовими (r = 2)
 if (TOUR && Array.isArray(TOUR.relics?.[tidx]) && TOUR.relics[tidx].includes("alchemical_crucible")) {
   const greens = startHand.filter(c => c.r === 0 && !isSp(c.t));
   greens.sort(() => Math.random() - 0.5).slice(0, 2).forEach(c => {
     const isHeal = HEAL_CARDS.includes(c.t);
     const pool = CODEX_ENTRIES.filter(e => e.r === 2 && e.cat === (isHeal ? "heal" : "dmg"));
     if (pool.length) { const up = pool[rnd(pool.length)]; c.t = up.t; c.r = 2; }
     else c.r = 2;
   });
 }
 const staminaCount = (TOUR && Array.isArray(TOUR.relics?.[tidx])) ? TOUR.relics[tidx].filter(id => id === "amulet_stamina").length : 0;
 const hasBloodAltar = !!(TOUR && TOUR.relics?.[tidx]?.includes("blood_altar"));
 const hasHermes = !!(TOUR && TOUR.relics?.[tidx]?.includes("trap_hermes"));
 const isCampBoss = !!(campNode && tidx === 1);
 let maxHpVal = isCampBoss ? campNode.hp : 100;
 if (!isCampBoss && staminaCount > 0) maxHpVal += 15 * staminaCount;
 const initHpVal = isCampBoss ? campNode.hp : (hasBloodAltar ? Math.max(1, maxHpVal - 25) : maxHpVal);
 const isMe = tidx === 0;
 const botCrestIdx = isMe ? (PROFILE.crest || 0) : isCampBoss ? campNode.crestIdx : ((tidx + rnd(AV_SVG.length)) % AV_SVG.length);
 const botBannerIdx = isMe ? (PROFILE.banner || 0) : isCampBoss ? campNode.bannerIdx : ((tidx + rnd(PL_BANNERS.length)) % PL_BANNERS.length);
 const localBnObj = PL_BANNERS[botBannerIdx] || PL_BANNERS[0];
 const localShMeta = resolveShieldMeta(localBnObj);
 const mktFrames = (window.DCARD_MARKET && Array.isArray(window.DCARD_MARKET.AVATAR_FRAMES)) ? window.DCARD_MARKET.AVATAR_FRAMES : [];
 const resolvedFrameId = isMe
   ? (PROFILE.avatarFrame || "none")
   : isCampBoss
     ? (campNode.avatarFrame || "none")
     : (mktFrames.length > 1 ? mktFrames[1 + ((tidx * 7 + botBannerIdx) % (mktFrames.length - 1))].id : "none");
 P.push({
 name: isCampBoss ? campNode.boss : (allNames[tidx] || (i ? botNames[i - 1] : myNick)),
 tourIdx: tidx,
 crestIdx: botCrestIdx,
 bannerIdx: botBannerIdx,
 bannerId: (localBnObj && localBnObj.id) || "obsidian",
 hasCustomShield: !!((localShMeta && localShMeta.colors) || (localBnObj && localBnObj.shieldColors)),
 shieldShape: (localShMeta && localShMeta.shape) || "",
 shieldFx: (localShMeta && localShMeta.fxClass) || "",
 avatarFrame: resolvedFrameId,
 cardBack: getPlayerCardBackId(),
 hp: initHpVal,
 maxHp: maxHpVal,
 relicShield: isCampBoss ? (campNode.shield || 0) : (hasHermes ? 12 : 0),
 tempShield: 0,
 delayedHeal: 0,
 healsPlayedCount: 0,
 forestMossPending: 0,
 valkyrieBuff: 0,
 stoneSkinRounds: 0,
 dragonBloodActive: 0,
 eternalYouthBonus: 0,
 echoUsed: false,
 hand: startHand,
 fx: [],
 alive: true,
 frost: 0,
 reforgeLeft: chosenArena.id === "forge" ? 1 : 0,
 tookPrevDmg: !!SESSION_PREV_DMG[tidx],
 disorient: 0,
 dsAge: 0,
 boreasCut: 0,
 sisReturned: false,
 healedInMatch: false,
 lastHeal: 0,
 attackedThisRound: false,
 burnImmune: 0,
 lifeRoot: 0,
 lifeRootUsed: false,
 timeWarp: 0,
 forgeBuff: 0,
 iceArmor: 0,
 specFreeze: 0,
 hermesShadow: 0,
 lastRoundAction: null,
 fortuneBonus: 0,
 fortuneKeep: 0,
 roundHealAmt: 0,
 healedCardThisRound: false,
 curRoundDmgTaken: 0,
 lastRoundDmgTaken: 0,
 cardsPlayedCount: 0,
 labyrinth: 0,
 rankedDeckBase: rankedCfg ? startHand.map(c => ({ t: c.t, r: c.r, sp: !!(c.sp || isSp(c.t)) })) : null,
 rankedSpecUsed: false,
 rankedCycle: 1,
 rankedTempRestore: null
 });
 }
 }
 $("ov").style.display = "none";
 // Повністю очищаємо попередній стіл, карти на столі та стрілки ще до показу Арени
 CU = { a: -1, d: -1 };
 arrowKey = "";
 T = {};
 $("table").innerHTML = "";
 $("arrows").innerHTML = "";
 $("banner").innerHTML = "";
 const _ar = $("athena-recon"); if (_ar) { _ar.classList.remove("show"); _ar.innerHTML = ""; }
 REFORGE_MODE = false; ECLIPSE_PHASE = 'day'; ECLIPSE_ROUND = 1; ASTRAL_RARITY = 0;
 if (chosenArena) chosenArena._mirrorDecks = {};
 applyArena(chosenArena);
 updateReforgeUI();
 STAT = TOUR && TOUR.stat ? TOUR.stat : Array.from({ length: TOUR ? TOUR.n : n }, () => ({ dmg: 0, heal: 0, big: 0, specs: 0 }));
 if (TOUR) TOUR.stat = STAT;
 snd("throw");
 musicStart();
 const ICICLES = `<svg class="icicles" viewBox="0 0 100 26" preserveAspectRatio="none"><defs><linearGradient id="icg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#bae6fd"/><stop offset="1" stop-color="#38bdf8" stop-opacity=".55"/></linearGradient></defs><path d="M0 0H100V4L96 4 93 16 90 4 84 4 81 24 78 4 70 4 67 12 64 4 55 4 52 20 49 4 40 4 37 14 34 4 26 4 23 26 20 4 12 4 9 12 6 4 0 4Z" fill="url(#icg)" stroke="#e8f8ff" stroke-width=".8" stroke-linejoin="round"/><path d="M81 6L81.4 20M23 6L23.4 22M52 6L52.3 16" stroke="#fff" stroke-width=".9" opacity=".9"/><circle class="dr" cx="81" cy="25" r="1.4" fill="#e0f7ff"/><circle class="dr dr2" cx="23" cy="27" r="1.4" fill="#e0f7ff"/></svg>`;
 $("seats").innerHTML = P.map((p, i) => {
 const rIcons = getPlayerRelics(i).map(r =>
   `<span class="relic-badge tier-${r.tier}" data-p="${i}" data-rid="${r.id}" title="${r.name} (${r.tierName}): ${r.desc}">${r.icon}</span>`
 ).join("");
 return buildPlayerPlaqueHtml({
   id: `p${i}`,
   nick: p.name,
   crestIdx: p.crestIdx ?? 0,
   bannerIdx: p.bannerIdx ?? 0,
   frameId: (!onlineCfg?.isSpectator && i === 0) ? (PROFILE.avatarFrame || "none") : (p.avatarFrame || "none"),
   hpText: `${p.hp} ${UI_IC.heart} · ${p.hand.length} ${UI_IC.card}`,
   relicsHtml: rIcons,
   iciclesHtml: ICICLES,
   isMenuPreview: false
 });
 }).join("");
 if (onlineCfg && window.NET && NET.active && window.DCARD_NET && typeof DCARD_NET.subscribeEmotes === "function") {
   DCARD_NET.subscribeEmotes(onlineCfg.matchId, handleIncomingNetEmote);
 }
 cam = 0;
 place();
 focus(0);
 renderHand();
 upd();
 if ((onlineCfg && onlineCfg.isSpectator) || (TOUR && !onlineCfg && !P.some(pl => (pl.tourIdx ?? 0) === 0))) {
  setTourSpectating(true);
 }
 if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
 if (typeof window.auraEnsureRunning === "function") window.auraEnsureRunning();

 // Одразу ховаємо стіл, кільце, плашки та карти ДО показу назви Арени!
 const tbl = $("tbl");
 const ringSvg = $("ring");
 const handEl = $("hand");
 const seats = P.map((_, i) => $("p" + i)).filter(Boolean);
 const handCards = handEl ? Array.from(handEl.children) : [];
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if (!reduce) {
 if (tbl) { tbl.style.opacity = "0"; tbl.style.transform = "scale(0.55)"; }
 if (ringSvg) { ringSvg.style.opacity = "0"; ringSvg.style.transform = "scale(0.65) rotate(-60deg)"; }
 seats.forEach(s => {
 s.style.opacity = "0";
 s.style.transform = "translate(-50%, -50%) scale(0.55)";
 const fillArc = s.querySelector(".hp-fill-arc");
 if (fillArc) fillArc.setAttribute("stroke-dasharray", "0 226.2");
 });
 handCards.forEach(c => { c.style.opacity = "0"; });
 }

 (async () => {
 await announceArenaIntro(chosenArena, myGame);
 if (myGame !== gameId) return;
 await altarAwakeningIntro(myGame);
 if (myGame !== gameId) return;
 if (chosenArena && chosenArena.id === "swamp") {
 P.forEach((p, idx) => {
 p.fx.push({ t: "g", v: 10, left: 1 });
 pop(idx, "+10 РЕГЕН", "#a3e635");
 burst(idx, "#a3e635");
 });
 snd("heal");
 upd();
 await sl(420);
 }
 if (myGame === gameId) run(myGame);
 })();
}

// ВАРІАНТ 1: «Пробудження Вівтаря» (Магічно-ритуальний старт матчу ~1.5 с — запускається ПІСЛЯ назви Арени)

function getPlayerPos(i, S) {
 const a = i * 2 * Math.PI / n;
 const baseRad = innerWidth < 520 ? 0.34 : 0.38;
 const rad = (n >= 5 ? baseRad - 0.03 : baseRad) * S;
 return [
 S / 2 - rad * Math.sin(a),
 S / 2 + rad * Math.cos(a)
 ];
}

function place() {
 const S = Math.min($("stage").clientWidth, $("stage").clientHeight) || 300;
 const w = $("world");
 w.style.width = w.style.height = S + "px";
 let ch = "";
 for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = S / 2 + .3 * S * Math.cos(a), y = S / 2 + .3 * S * Math.sin(a); ch += `<path d="M-6 -8L5 0L-6 8" transform="translate(${x} ${y}) rotate(${a * 180 / Math.PI + 90})" fill="none" stroke="#e2b86bcc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`; }
 $("ring").setAttribute("viewBox", `0 0 ${S} ${S}`);
 $("ring").innerHTML = `<g class="ring-rotor" style="transform-origin:${S / 2}px ${S / 2}px"><animateTransform attributeName="transform" type="rotate" from="0 ${S / 2} ${S / 2}" to="360 ${S / 2} ${S / 2}" dur="22s" repeatCount="indefinite"/>${ch}</g>`;
 syncArenaRingAnimation();
 const seatsEl = $("seats");
 if (seatsEl) seatsEl.classList.toggle("crowd-5", n >= 5);
 P.forEach((p, i) => {
 const [px, py] = getPlayerPos(i, S);
 const e = $("p" + i);
 if (!e) return;
 e.style.left = px + "px";
 e.style.top = py + "px";
 });
}

function focus(i) {
 const w = $("world"), S = w.offsetWidth, a = i * 2 * Math.PI / n;
 const dx = .38 * S * Math.sin(a) * .06, dy = -.38 * S * Math.cos(a) * .06;
 w.style.transform = `translate(${dx}px, ${dy}px) rotateX(16deg) scale(.97)`;
}


const isColosseumHex = (c, ownerHp = 100) => !!(c && (c._colHex || (CUR_ARENA && CUR_ARENA.id === "colosseum" && ownerHp > 60 && HEAL_CARDS.includes(c.t))));
function colosseumHexDmg(c, ownerHp = 100) {
 if (c && c._colHexDmg) return c._colHexDmg;
 let base = val(c, ownerHp);
 if (c.t === "H" && ownerHp < 40) base += 8;
 if (c.t === "6" && ownerHp < 30) base += 7;
 return Math.max(1, Math.round(base * 0.5));
}


function blob(c, N, amp, jag) {
 let pts = [];
 for (let k = 0; k < N; k++) {
 const t = 2 * Math.PI * k / N, cx = Math.cos(t), sy = Math.sin(t);
 const o = jag ? (k % 2 ? -amp : amp) : amp * Math.sin(k * 1.7);
 pts.push((50 + (40 + o) * Math.sign(cx) * Math.pow(Math.abs(cx), .55)).toFixed(1) + "," + (70 + (58 + o) * Math.sign(sy) * Math.pow(Math.abs(sy), .55)).toFixed(1));
 }
 return `<polygon points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`;
}
function backSvg(k, styleId = null) {
 const st = (styleId && typeof styleId === "string") ? styleId : getPlayerCardBackId();
 const build = () => {
  const [origC, origM, origB] = BK[k] || BK.s;
  const themePal = {
    meander:           ["#fde047", "#5c2b06", "#160902", "#f59e0b"],
    frost_back:        ["#bae6fd", "#0c4a6e", "#041426", "#38bdf8"],
    astral_back:       ["#e879f9", "#3b0764", "#090318", "#a855f7"],
    forge_back:        ["#fdba74", "#7f1d1d", "#180404", "#f97316"],
    mkt_olive_mosaic:  ["#86efac", "#14532d", "#03150a", "#22c55e"],
    mkt_poseidon_wave: ["#7dd3fc", "#1e3a8a", "#041029", "#0284c7"],
    mkt_moirai_loom:   ["#f0abfc", "#4c1d95", "#0e031c", "#a855f7"],
    mkt_tartarus_rune: ["#fca5a5", "#7f1d1d", "#1a0305", "#ef4444"],
    mkt_olympus_sun:   ["#fef08a", "#854d0e", "#1c0b01", "#facc15"],
    blizzard_heart:    ["#7dd3fc", "#0c223b", "#030712", "#38bdf8"]
  };
  const dynMeta = (window.DCARD_MARKET && typeof window.DCARD_MARKET.getCardBackMeta === "function")
    ? window.DCARD_MARKET.getCardBackMeta(st)
    : null;
  const dynStyle = dynMeta || ((window.DCARD_MARKET && typeof window.DCARD_MARKET.getCardBackStyle === "function")
    ? window.DCARD_MARKET.getCardBackStyle(st)
    : null);
  const pal = themePal[st] || (dynStyle && dynStyle.pal ? dynStyle.pal : null);
  const c = origC;
  const borderCol = pal ? pal[0] : origC;
  const m = pal ? pal[1] : origM;
  const b = pal ? pal[2] : origB;
  const ac = pal ? (pal[3] || pal[0]) : origC;
  const id = `bk_${k}_${st}`;
  const q = f => ["", "translate(100 0) scale(-1 1)", "translate(0 140) scale(1 -1)", "translate(100 140) scale(-1 -1)"].map(t => `<g transform="${t}">${f}</g>`).join("");
  let corner = "", frame = "", emb = "", customDeco = "", emblemRing = "", animClass = (dynMeta && dynMeta.animClass) || "";

  const mktArt = (window.DCARD_MARKET && typeof window.DCARD_MARKET.renderCardBackArt === "function")
    ? window.DCARD_MARKET.renderCardBackArt(st, k, id, [borderCol, m, b, ac])
    : null;

  if (mktArt) {
    customDeco = mktArt.customDeco || "";
    emblemRing = mktArt.emblemRing || "";
    if (mktArt.animClass) animClass = mktArt.animClass;
  } else if (dynStyle && dynStyle.motif) {
    const mc = pal[0], ac = pal[3] || pal[0];
    switch (dynStyle.motif) {
      case "cyber":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".46" stroke-width="1.2"><polygon points="50,12 86,34 86,106 50,128 14,106 14,34"/><path d="M14 34L50 54L86 34M14 106L50 86L86 106M50 12V36M50 104V128"/></g>`;
        break;
      case "crimson":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".5" stroke-width="1.3"><path d="M12 18L88 122M88 18L12 122" stroke-opacity=".28"/><polygon points="50,10 86,70 50,130 14,70"/><polygon points="50,24 76,70 50,116 24,70" stroke-dasharray="4 3"/></g>`;
        break;
      case "astral":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".44"><circle cx="50" cy="70" r="42" stroke-dasharray="3 4"/><ellipse cx="50" cy="70" rx="40" ry="16" transform="rotate(-30 50 70)"/><ellipse cx="50" cy="70" rx="40" ry="16" transform="rotate(30 50 70)"/></g><g fill="${mc}" opacity=".85"><circle cx="22" cy="24" r="1.5"/><circle cx="78" cy="26" r="1.4"/><circle cx="22" cy="116" r="1.5"/><circle cx="78" cy="114" r="1.4"/></g>`;
        break;
      case "frost":
        customDeco = `<g stroke="${mc}" stroke-opacity=".46" stroke-width="1.15" fill="none"><polygon points="50,12 84,70 50,128 16,70"/><path d="M50 12V128M16 70H84M26 36L74 104M74 36L26 104" stroke-opacity=".28"/></g>`;
        break;
      case "emerald":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".45" stroke-width="1.25"><ellipse cx="50" cy="70" rx="36" ry="52"/><ellipse cx="50" cy="70" rx="26" ry="38" stroke-dasharray="5 3"/><path d="M10 34Q50 18 90 34M10 106Q50 122 90 106"/></g>`;
        break;
      case "imperial":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".55" stroke-width="1.3"><rect x="9" y="9" width="82" height="122" rx="4" stroke-dasharray="7 2 2 2"/><circle cx="50" cy="70" r="40"/><polygon points="50,14 60,34 82,36 66,50 70,72 50,60 30,72 34,50 18,36 40,34" fill="${ac}" fill-opacity=".14"/></g>`;
        break;
      case "magma":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".52" stroke-width="1.3"><path d="M12 28L36 48L18 76L38 108M88 28L64 48L82 76L62 108"/><polygon points="50,14 86,44 74,122 26,122 14,44"/></g>`;
        break;
      case "carbon":
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".4" stroke-width="1.2"><rect x="11" y="11" width="78" height="118" rx="6"/><path d="M11 38L50 16L89 38M11 102L50 124L89 102"/><circle cx="50" cy="70" r="34" stroke-dasharray="8 4"/></g>`;
        break;
      default: // aurora
        customDeco = `<g fill="none" stroke="${mc}" stroke-opacity=".48" stroke-width="1.4"><path d="M8 30C28 10 72 50 92 26"/><path d="M8 110C28 90 72 130 92 106"/><circle cx="50" cy="70" r="38" stroke="${ac}" stroke-dasharray="5 3"/></g>`;
        break;
    }
  } else if (st === "meander") {
    customDeco = `<rect x="7.5" y="7.5" width="85" height="125" rx="3" fill="none" stroke="#fde047" stroke-width="1.3" stroke-dasharray="6 2 2 2" opacity=".75"/>` +
      q(`<path d="M9 9h14v5h-9v5h5v-2" fill="none" stroke="#fde047" stroke-width="1.4" opacity=".85"/>`);
  } else if (st === "frost_back") {
    customDeco = `<g stroke="#bae6fd" stroke-opacity=".35" stroke-width="1"><polygon points="50,14 84,70 50,126 16,70" fill="none"/><polygon points="50,24 76,70 50,116 24,70" fill="none"/></g>` +
      q(`<path d="M10 10L24 10M10 10L10 24M10 10L20 20" stroke="#e0f2fe" stroke-width="1.3" opacity=".8"/>`);
  } else if (st === "astral_back") {
    customDeco = `<g fill="none" stroke="#e879f9" stroke-opacity=".4"><circle cx="50" cy="70" r="42" stroke-dasharray="3 4"/><ellipse cx="50" cy="70" rx="40" ry="18" transform="rotate(-28 50 70)"/><ellipse cx="50" cy="70" rx="40" ry="18" transform="rotate(28 50 70)"/></g>` +
      `<g fill="#fae8ff" opacity=".85"><circle cx="20" cy="24" r="1.4"/><circle cx="80" cy="28" r="1.3"/><circle cx="22" cy="116" r="1.5"/><circle cx="78" cy="112" r="1.2"/><circle cx="50" cy="18" r="1.7"/><circle cx="50" cy="122" r="1.7"/></g>`;
  } else if (st === "forge_back") {
    customDeco = `<g fill="none" stroke="#fb923c" stroke-opacity=".45" stroke-width="1.2"><path d="M12 36L34 52L20 76L36 96"/><path d="M88 36L66 52L80 76L64 96"/><polygon points="50,14 86,34 86,106 50,126 14,106 14,34" stroke="#fde047" stroke-opacity=".45"/></g>`;
  } else if (st === "mkt_olive_mosaic") {
    customDeco = `<g fill="none" stroke="#86efac" stroke-opacity=".45" stroke-width="1.2"><rect x="10" y="10" width="80" height="120" rx="4" stroke-dasharray="4 3"/><ellipse cx="50" cy="70" rx="34" ry="48"/></g>` +
      q(`<path d="M12 18c6 0 11 5 11 11-6 0-11-5-11-11z" fill="#4ade80" fill-opacity=".35"/>`);
  } else if (st === "mkt_poseidon_wave") {
    customDeco = `<g fill="none" stroke="#7dd3fc" stroke-opacity=".45" stroke-width="1.3"><path d="M8 28c14-10 28 10 42 0s28 10 42 0"/><path d="M8 112c14-10 28 10 42 0s28 10 42 0"/><circle cx="50" cy="70" r="39" stroke-dasharray="6 3"/></g>`;
  } else if (st === "mkt_moirai_loom") {
    customDeco = `<g fill="none" stroke="#f0abfc" stroke-opacity=".44" stroke-width="1.15"><path d="M10 24C36 52 64 52 90 24"/><path d="M10 116C36 88 64 88 90 116"/><polygon points="50,12 88,70 50,128 12,70" stroke-dasharray="3 3"/></g>`;
  } else if (st === "mkt_tartarus_rune") {
    customDeco = `<g fill="none" stroke="#fca5a5" stroke-opacity=".48" stroke-width="1.3"><polygon points="50,10 88,36 74,122 26,122 12,36"/><path d="M20 42L50 18L80 42M20 98L50 122L80 98"/></g>`;
  } else if (st === "mkt_olympus_sun") {
    customDeco = `<g fill="none" stroke="#fef08a" stroke-opacity=".55" stroke-width="1.25"><circle cx="50" cy="70" r="42"/><circle cx="50" cy="70" r="35" stroke-dasharray="5 3"/><polygon points="50,12 58,28 76,28 62,40 68,56 50,46 32,56 38,40 24,28 42,28" fill="#fde047" fill-opacity=".14"/></g>`;
  } else if (st === "blizzard_heart") {
    customDeco = `<g class="cb-bh-runes" fill="none" stroke="#7dd3fc" stroke-width="1.25">` +
      `<polygon points="50,10 86,34 86,106 50,130 14,106 14,34" stroke-opacity=".58"/>` +
      `<polygon points="50,22 76,70 50,118 24,70" stroke="#bae6fd" stroke-opacity=".46"/>` +
      `<path d="M50 10V130M14 70H86M24 34L76 106M76 34L24 106" stroke="#38bdf8" stroke-opacity=".26"/>` +
      `<path class="cb-bh-glyph" d="M22 26l6 4-6 4M78 26l-6 4 6 4M22 114l6-4-6-4M78 114l-6-4 6-4M46 18h8M46 122h8" stroke="#e0f2fe" stroke-width="1.4" stroke-linecap="round"/>` +
      `</g>`;
  }

  if (k === "d") {
  corner = q(`<path d="M5 5H27Q11 10 5 27Z" fill="url(#${id}a)"/><circle cx="8.5" cy="8.5" r="1.6" fill="#fff"/>`);
  frame = blob(borderCol, 56, 5, true);
  emb = `<g transform="rotate(40 50 70)"><polygon points="50,32 56,46 55,87 45,87 44,46" fill="url(#${id}s)" stroke="#fff" stroke-width=".6"/><line x1="50" y1="40" x2="50" y2="84" stroke="#ffffff99" stroke-width="1"/><rect x="36" y="87" width="28" height="6" rx="3" fill="#ffd9a0" stroke="#7a4a10" stroke-width=".6"/><rect x="46.5" y="93" width="7" height="14" rx="2" fill="#5a1620"/><circle cx="50" cy="110" r="4" fill="${c}" stroke="#fff" stroke-width=".8"/></g>`;
  } else if (k === "h") {
  corner = q(`<rect x="6" y="6" width="16" height="16" rx="2" fill="none" stroke="${borderCol}" stroke-width="1.6"/><rect x="10" y="10" width="8" height="8" fill="${c}"/>`);
  frame = blob(borderCol, 72, 3.2, false);
  emb = `<path d="M41 47h18v19h19v18H59v19H41V84H22V66h19z" fill="url(#${id}s)" stroke="#fff" stroke-width=".8"/><path d="M45 52h10v19h19v8H55v19H45V79H26v-8h19z" fill="#ffffff55"/><g fill="#fff"><circle cx="50" cy="42" r="2"/><circle cx="50" cy="108" r="2"/><circle cx="17" cy="75" r="2"/><circle cx="83" cy="75" r="2"/></g>`;
  } else if (k === "q") {
  corner = q(`<path d="M5 5H27Q11 10 5 27Z" fill="url(#${id}a)"/><circle cx="8.5" cy="8.5" r="1.6" fill="#ccfbf1"/>`);
  frame = blob(borderCol, 64, 3.8, false) + `<circle cx="50" cy="70" r="31" fill="none" stroke="${borderCol}" stroke-dasharray="4 3" stroke-width="1.1"/>`;
  emb = `<path d="M40 54 C40 43 60 43 60 54 C60 62 50 64 50 73" fill="none" stroke="url(#${id}s)" stroke-width="7.5" stroke-linecap="round"/><path d="M40 54 C40 43 60 43 60 54 C60 62 50 64 50 73" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/><circle cx="50" cy="87" r="4.6" fill="url(#${id}s)" stroke="#ffffff" stroke-width="1"/>`;
  } else {
  corner = q(`<path d="M5 5L27 10L18 14L29 25L25 29L14 18L10 27Z" fill="url(#${id}a)"/>`);
  let r = ""; for (let t = 0; t < 24; t++) { const a = t * Math.PI / 12, l = t % 2 ? 40 : 46; r += `<line x1="${50 + 30 * Math.cos(a)}" y1="${70 + 30 * Math.sin(a)}" x2="${50 + l * Math.cos(a)}" y2="${70 + l * Math.sin(a) * 1.4}" stroke="${borderCol}" stroke-opacity=".55" stroke-width="1"/>`; }
  frame = r + `<circle cx="50" cy="70" r="33" fill="none" stroke="${borderCol}" stroke-dasharray="3 3" stroke-width="1"/>`;
  emb = `<polygon points="50,40 77,88 23,88" fill="url(#${id}s)" stroke="#fff" stroke-width=".7"/><polygon points="50,100 23,52 77,52" fill="url(#${id}s)" fill-opacity=".85" stroke="#fff" stroke-width=".7"/><polygon points="50,58 62,78 38,78" fill="${b}" fill-opacity=".6"/><circle cx="50" cy="70" r="3" fill="#fff"/>`;
  }
  return `<svg class="cb-svg${animClass ? " " + animClass : ""}" viewBox="0 0 100 140" preserveAspectRatio="none" style="width:100%;height:100%;display:block"><defs>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${borderCol}"/><stop offset="1" stop-color="${m}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${m}"/></linearGradient>
<radialGradient id="${id}d"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
<pattern id="${id}p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H8M0 0V8" stroke="${borderCol}" stroke-opacity=".14" stroke-width=".6"/></pattern></defs>
<rect width="100" height="140" fill="url(#${id}g)"/><rect width="100" height="140" fill="url(#${id}p)"/>
<rect x="2.5" y="2.5" width="95" height="135" rx="6" fill="none" stroke="${borderCol}" stroke-width="1.6"/><rect x="5" y="5" width="90" height="130" rx="4" fill="none" stroke="${borderCol}" stroke-opacity=".42" stroke-width=".6"/>
${customDeco}${frame}<circle cx="50" cy="70" r="38" fill="url(#${id}d)"/>${emblemRing}${corner}${emb}
<g fill="#fff"><circle cx="30" cy="30" r=".9"/><circle cx="72" cy="40" r=".7"/><circle cx="26" cy="108" r=".8"/><circle cx="76" cy="104" r="1"/></g></svg>`;
 };
 return window.SVG_CACHE ? window.SVG_CACHE.getBack(k, st, build) : build();
}

// ВИПРАВЛЕНО: Стрілка використовує точні координати getPlayerPos
let arrowKey = "";
function drawArrow() {
 const svg = $("arrows"), wEl = $("world");
 if (!svg || !wEl) return;
 const S = wEl.offsetWidth;
 const key = CU.a + ">" + CU.d + (CU.tar ? ":T" : "") + "@" + S; if (key === arrowKey) return; arrowKey = key;
 svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
 if (CU.a < 0 || CU.d < 0) { svg.innerHTML = ""; return; }
 // Якщо діє Смола Аїда (CU.tar), стрілка світиться фіолетовим і вказує на уповільненого гравця (бо тепер ходять НА нього)
 const fromIdx = CU.tar ? CU.d : CU.a;
 const toIdx = CU.tar ? CU.a : CU.d;
 const [x1, y1] = getPlayerPos(fromIdx, S);
 const [x2, y2] = getPlayerPos(toIdx, S);
 const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, pd = 54;
 const col = CU.tar ? "#c084fc" : (CU.a === 0 ? "#ff5a4d" : CU.d === 0 ? "#4db8ff" : "#aeb8e8");
 const glowW = CU.tar ? 10 : 6;
 const glowOp = CU.tar ? 0.65 : 0.35;
 svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker><filter id="gl"><feGaussianBlur stdDeviation="${CU.tar ? 4.5 : 3}"/></filter></defs>
 <line x1="${x1 + ux * pd}" y1="${y1 + uy * pd + 5}" x2="${x2 - ux * pd}" y2="${y2 - uy * pd + 5}" stroke="rgba(0,0,0,0.52)" stroke-width="${glowW + 3}" stroke-linecap="round"/>
 <line x1="${x1 + ux * pd}" y1="${y1 + uy * pd}" x2="${x2 - ux * pd}" y2="${y2 - uy * pd}" stroke="${CU.tar ? '#9333ea' : col}" stroke-width="${glowW}" opacity="${glowOp}" filter="url(#gl)"/>
 <line class="adash" x1="${x1 + ux * pd}" y1="${y1 + uy * pd}" x2="${x2 - ux * pd}" y2="${y2 - uy * pd}" stroke="${col}" stroke-width="${CU.tar ? 3.8 : 3}" stroke-dasharray="12 10" marker-end="url(#ah)"/>`;
}
window.onresize = () => { if (P.length) { place(); arrowKey = ""; drawArrow(); layoutWheel($("hand")); } if ($("glory-ov")?.classList.contains("open")) updateGloryTrackFill($("glory-ov"), PROFILE.trophies || 0); };


let _arrowQueued = false;
function upd() {
 if (!_arrowQueued) {
   _arrowQueued = true;
   Promise.resolve().then(() => { _arrowQueued = false; drawArrow(); });
 }
 if (MU && P) MU.tense = P.some(p => p.alive && p.hp < 35);
 const seatsEl = $("seats");
 if (seatsEl) seatsEl.classList.toggle("crowd-5", n >= 5);
 P.forEach((p, i) => {
  const e = $("p" + i);
  if (!e) return;
  if (!e._refs) {
    const small = e.querySelector("small");
    if (small) {
      small.innerHTML = `<span class="hp-num"></span> ${UI_IC.heart}<span class="sh-wrap" style="display:none"> ${UI_IC.shield}<span class="sh-num"></span></span> · <span class="hc-num"></span> ${UI_IC.card}`;
    }
    e._refs = {
      rt: $("rt" + i),
      fillArc: e.querySelector(".hp-fill-arc"),
      barFill: e.querySelector("i"),
      sts: e.querySelector(".sts"),
      hpNum: small ? small.querySelector(".hp-num") : null,
      shWrap: small ? small.querySelector(".sh-wrap") : null,
      shNum: small ? small.querySelector(".sh-num") : null,
      hcNum: small ? small.querySelector(".hc-num") : null
    };
  }
  const refs = e._refs;
  const h = Math.max(0, p.hp);
  const isEffAtt = CU.tar ? (i === CU.d) : (i === CU.a);
  const isEffDef = CU.tar ? (i === CU.a) : (i === CU.d);
  const nextCls = "pl pl-medallion banner-" + (p.bannerId || "obsidian") + (p.hasCustomShield ? " has-custom-shield" : "") + (p.shieldShape ? " sh-shape-" + p.shieldShape : "") + (p.shieldFx ? " " + p.shieldFx : "") + (p.alive ? "" : " dead") + (isEffAtt ? " att" : isEffDef ? " def" : "") + (p.alive && (p.frost || p.specFreeze > 0) ? " frozen" : "") + (p.alive && p.iceArmor > 0 ? " has-ice-armor" : "") + (p.alive && p.forgeBuff > 0 ? " has-forge-buff" : "") + (p.alive && p.hermesShadow > 0 ? " has-hermes-shadow" : "") + (p.alive && p.stoneSkinRounds > 0 ? " has-stone-skin" : "") + (p.alive && p.dragonBloodActive > 0 ? " has-dragon-blood" : "") + (p.alive && p.eternalYouthBonus > 0 ? " has-eternal-youth" : "") + (p.alive && p.timeWarp > 0 ? " time-warped" : "") + (p.alive && p.fx.some(f => f.t === "b") ? " burn" : "") + (p.alive && p.fx.some(f => f.t === "p") ? " poisoned" : "") + (p.alive && p.thorn > 0 ? " thorn has-thorns" : "") + (p.alive && p.shellDef > 0 ? " has-shell" : "") + (p.alive && p.slow > 0 ? " tar-slowed" : "") + (p.alive && p.revHeal > 0 ? " rev-heal" : "") + (p.alive && p.disorient > 0 ? " disoriented" : "") + (p.alive && p.burnImmune > 0 ? " burn-immune" : "") + (p.alive && p.lifeRoot > 0 ? " has-life-root" : "") + (p.alive && p.fx.some(f => f.t === "sc") ? " sac-cursed" : "");
  if (e._cls !== nextCls) { e._cls = nextCls; e.className = nextCls; }
  syncThornAura(i, p, e);
  syncShellAura(i, p, e);
  if (typeof syncStoneSkinAura === "function") syncStoneSkinAura(i, p, e);
  const rt = refs.rt;
  if (rt) {
    const rtSig = !p.alive ? "0" : isEffAtt ? (CU.tar ? "AT" : "A") : isEffDef ? (CU.tar && i === CU.a ? "DT" : "D") : "0";
    if (e._rtSig !== rtSig) {
      e._rtSig = rtSig;
      if (rtSig === "A" || rtSig === "AT") { rt.style.display = "block"; rt.className = "role-tag tag-att"; rt.innerHTML = rtSig === "AT" ? `${UI_IC.bolt} ПЕРЕХОПЛЕННЯ` : "АТАКУЄ"; }
      else if (rtSig === "D" || rtSig === "DT") { rt.style.display = "block"; rt.className = "role-tag tag-def"; rt.innerHTML = rtSig === "DT" ? `${UI_IC.hourglass} ЗАХИСТ` : "ЗАХИСТ"; }
      else { rt.style.display = "none"; }
    }
  }
  const maxH = p.maxHp || 100;
  const pct = Math.min(100, Math.max(0, (h / maxH) * 100));
  const fillDash = ((pct / 100) * 169.65).toFixed(1);
  const arcCol = `hsl(${Math.round(pct * 1.2)}, 82%, 48%)`;
  const arcSig = fillDash + "|" + arcCol;
  if (e._arcSig !== arcSig) {
    e._arcSig = arcSig;
    if (refs.fillArc) {
      refs.fillArc.setAttribute("stroke-dasharray", `${fillDash} 226.2`);
      refs.fillArc.setAttribute("stroke", arcCol);
    }
    if (refs.barFill) { refs.barFill.style.width = pct + "%"; refs.barFill.style.background = arcCol; }
  }
  const sts = refs.sts, shtml = stsHtml(i, p);
  if (sts && e._sig !== shtml) { e._sig = shtml; sts.innerHTML = shtml; }
  const shVal = (p.relicShield > 0 ? p.relicShield : 0) + (p.tempShield > 0 ? p.tempShield : 0);
  const hcVal = p.hand.length;
  if (refs.hpNum && e._hpV !== h) { e._hpV = h; refs.hpNum.textContent = String(h); }
  if (refs.shWrap && e._shV !== shVal) {
    e._shV = shVal;
    refs.shWrap.style.display = shVal > 0 ? "" : "none";
    if (refs.shNum) refs.shNum.textContent = String(shVal);
  }
  if (refs.hcNum && e._hcV !== hcVal) { e._hcV = hcVal; refs.hcNum.textContent = String(hcVal); }
  if (!p.alive && !p.sliced) { p.sliced = true; sliceSeat(i, e); }
 });
 renderHand();
 renderReconWidget();
 if (typeof window.auraEnsureRunning === "function") window.auraEnsureRunning();
}

function renderReconWidget() {
 const box = $("athena-recon");
 if (!box) return;
 if (!P || !P.length || !P[0] || (P[0].tourIdx ?? 0) !== 0 || ($("ov") && $("ov").style.display !== "none")) {
  box.classList.remove("show");
  box.innerHTML = "";
  return;
 }
 const isOnline = !!(window.NET && NET.active);
 const myId = isOnline ? (P[0].netSeat ?? 0) : (P[0].tourIdx ?? 0);
 const found = [];
 let foeName = "";
 for (let i = 1; i < P.length; i++) {
  const p = P[i];
  if (!p || !p.alive) continue;
  (p.hand || []).forEach(c => {
   if (c._reconBy === myId && (c._reconTTL || 0) > 0) {
    found.push({ c, pIdx: i });
    if (!foeName) foeName = p.name;
   }
  });
 }
 if (!found.length) {
  box.classList.remove("show");
  box.innerHTML = "";
  return;
 }
 box.innerHTML = `<div class="ar-head"><span class="ar-title">${UI_IC.eye}<span>ОКО АФІНИ</span></span><span class="ar-foe">${foeName}</span></div><div class="ar-cards"></div>`;
 const row = box.querySelector(".ar-cards");
 found.slice(0, 2).forEach(({ c, pIdx }) => {
  const sp = isSp(c.t);
  const isHl = !sp && HEAL_CARDS.includes(c.t);
  const mini = document.createElement("div");
  mini.className = "ar-mini" + (sp ? " ar-spec" : isHl ? " ar-heal" : " ar-dmg");
  mini.style.setProperty("--rc", sp ? "#f59e0b" : R[c.r].c);
  mini.innerHTML = `<span class="ar-rar">${sp ? "СПЕЦ" : R[c.r].n}</span><span class="ar-ic">${iconFor(c)}</span><span class="ar-val">${cardLabel(c, P[pIdx] ? P[pIdx].hp : 100)}</span><span class="ar-nm">${cardName(c)}</span>`;
  mini.onclick = ev => { ev.stopPropagation(); showTip(c, mini); };
  row.appendChild(mini);
 });
 box.classList.add("show");
}


function recordHeal(pIdx, amt, markMatchHeal = false) {
 const p = P[pIdx];
 if (!p) return;
 if (amt > 0) {
  p.lastHeal = amt;
  p.roundHealAmt = (p.roundHealAmt || 0) + amt;
  const sIdx = p.globalTourIdx ?? p.tourIdx ?? pIdx;
  if (STAT[sIdx]) STAT[sIdx].heal = (STAT[sIdx].heal || 0) + amt;
 }
 if (markMatchHeal) {
  p.healedInMatch = true;
  p.healedCardThisRound = true;
 }
}

function resolveDeathOrSave(idx, evArr = null) {
 const p = P[idx];
 if (!p || p.hp > 0) return false;
 if (p.lifeRoot > 0 && !p.lifeRootUsed) {
  p.lifeRoot = 0;
  p.lifeRootUsed = true;
  p.hp = Math.min(p.maxHp || 100, 15);
  p.alive = true;
  recordHeal(idx, p.hp, false);
  if (typeof lifeRootSaveFx === "function") lifeRootSaveFx(idx);
  const msg = `${p.name}: «Коріння Життя» рятує від загибелі (HP → ${p.hp})!`;
  if (evArr) evArr.push(msg); else pushLog(msg);
  upd();
  return false;
 }
 const wasAlive = !!p.alive;
 p.hp = 0;
 p.alive = false;
 if (wasAlive) {
  const deadId = p.tourIdx ?? idx;
  if (!MATCH_ELIM_ORDER.includes(deadId)) MATCH_ELIM_ORDER.push(deadId);
 }
 return true;
}

function cleanseOneDebuff(idx, fzMap = null) {
 const p = P[idx];
 if (!p) return null;
 const order = NEGATIVE_KEYS.filter(k => {
  if (!EFFECT_DEFS[k].active(p)) return false;
  if (k === "pz" && !(p.fx || []).some(f => f.t === "p" && !f.uncurable)) return false;
  return true;
 });
 if (!order.length) return null;
 const pickedKey = order[0];
 const hadFrost = pickedKey === "fz" && !!p.frost;
 EFFECT_DEFS[pickedKey].clear(p);
 if (hadFrost) {
  if (fzMap) fzMap[idx] = false;
  if (typeof frostShatter === "function") frostShatter(idx);
 }
 if ((pickedKey === "stn" || pickedKey === "tl" || pickedKey === "sfz") && idx === 0) renderHand();
 return { key: pickedKey, name: EFFECT_DEFS[pickedKey].name };
}

const DESC = {
 o: (c, v) => `Легендарна: ${v} шкоди. Миттєво розсіює всі бафи цілі (відновлення, шипи) і руйнує її щит чи дзеркало.`,
 a: (c, v) => `Червона карта: ${v} шкоди одразу + «Горіння»: ще −15 HP наприкінці наступного кола.`,
 t: () => `Червона карта: +${healAmt(30)} HP та бар'єр «Шипи» ${UI_IC.rose} 35%: наступні 2 удари повертають 35% шкоди нападнику.`,
 e: () => `Легендарний ультимейт: рулетка мастей. ${UI_IC.suitSpade} −40 (пробиває щит) · ${UI_IC.suitHeart} +${healAmt(30)} HP, ворог −30% на наступну дію · ${UI_IC.suitDiamond} −15 і +10 до карт атаки в руці · ${UI_IC.suitClub} −20 і скидання випадкової карти ворога.`,
 n: () => `Легендарна: +${healAmt(40)} HP собі та повне спалення всіх дебафів — отрути, горіння, заморозки й слабкості — сонячним світлом.`,
 q: (c, v) => `Завдає ${v} шкоди й перетворює 1 випадкову карту в руці ворога на камінь на 2 кола — її не можна розіграти.`,
 y: (c, v) => `Завдає ${v} шкоди й охолоджує ціль: її наступна атака ослаблена на 5.`,
 j: (c, v) => `Епічна: завдає ${v} шкоди при атаці першим або ${v + 7} шкоди із засідки, якщо ти захищаєшся (ходиш другим у дуелі)!`,
 l: (c, v) => `Епічна: завдає ${v} прямої шкоди та накладає «Блок зцілення» ${UI_IC.chain} — наступне лікування чи регенерація ворога згорає.`,
 c: () => `Спецкарта-дзеркало: копіює карту, яку обрав опонент у цій дуелі, та розігрує її з силою 125% (×1.25)!`,
 H: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP; якщо твоє здоров'я нижче 40 HP, дає додатково +${healAmt(26) - healAmt(v)} HP (разом +${healAmt(26)} HP).`,
 D: (c, v) => `Синя карта шкоди: завдає −${v} HP; якщо у ворога більше 80 HP, шкода зростає до −${v + 6} HP.`,
 A: (c, v) => `Епічна карта шкоди: завдає −${v} HP одразу та накладає «Уповільнення» ${UI_IC.hourglass} — у наступній дуелі дія ворога втрачає пріоритет (він ходить другим).`,
 C: () => `Фіолетова карта: від 5 до 35 шкоди. Чим вище — тим сильніше`,
 S: (c, v) => `Зелена карта: завдає ${v} прямої шкоди; 1 раз за бій повертається в руку посиленою до ${dmgAmt(13, c)} шкоди.`,
 P: (c, v) => `Зелена карта: завдає ${v} шкоди одразу та накладає отруту −4 HP на ${2 + durBonus()} кола.`,
 F: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP, або +${healAmt(21)} HP, якщо на тобі немає жодного дебафа.`,
 T: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP та огортає тебе синім «Панцирем» ${UI_IC.shield} −25%: наступна атака суперника завдасть на 25% менше шкоди.`,
 W: (c, v) => `Фіолетова карта: завдає ${v} шкоди, або ${v + 7} шкоди, якщо ти вже отримував шкоду в попередній дуелі.`,
 G: (c, v) => `Червона карта: завдає ${v} шкоди одразу та підпалює ціль (${UI_IC.fire} −15 HP наприкінці наступного кола).`,
 L: (c, v) => `Червона карта: завдає ${v} шкоди, або критичні ${v + 8} шкоди, якщо твоє здоров'я нижче 50 HP.`,
 E: (c, v) => `Червона карта: завдає ${v} шкоди та накладає «Зворотне зцілення» ${UI_IC.brokenHeart} на 1 хід — наступний хіл ворога завдасть йому шкоди замість лікування.`,
 B: (c, v) => `Червона карта здоров'я: відновлює +${healAmt(v)} HP одразу та накладає регенерацію +${healAmt(10)} HP щокола протягом ${2 + durBonus()} кіл.`,
 K: (c, v) => `Червона карта здоров'я: відновлює +${healAmt(v)} HP та підсилює 1 випадкову карту атаки в твоїй руці на +8 шкоди.`,
 N: () => `Спецкарта рівноваги: вирівнює здоров'я між тобою і суперником до спільного середнього значення.`,
 d: (c, v) => `Завдає ${v} прямої шкоди цілі.`,
 p: (c) => `Отрута: −15 HP щокола протягом ${DUR[c.r] + durBonus()} кіл. Ефекти складаються. Щит блокує, Дзеркало повертає.`,
 h: (c, v) => `Одразу відновлює +${healAmt(v)} HP.`,
 g: (c) => `Відновлення: +${healAmt(20)} HP щокола протягом ${DUR[c.r] + durBonus()} кіл.`,
 s: (c, v) => `Перший номер (реактивно): миттєво перехоплює й блокує вхідний удар або отруту та б'є у відповідь на ${v}. Якщо ворог не атакує — +${healAmt(6)} HP.`,
 v: (c, v) => `Завдає ${v} шкоди й лікує тебе на ${healAmt(v)}.`,
 f: (c, v) => `Розжарення кузні: завдає ${dmgAmt(v, c)} шкоди, накладає «Горіння» ${UI_IC.fire} (−7 HP × ${2 + durBonus()} раунди) та баф «Розжарена зброя» (+25% до наступної карти шкоди).`,
 I: (c, v) => `Зелена карта: завдає ${v} прямої шкоди палицею.`,
 J: (c, v) => `Зелена карта: завдає ${v} прямої шкоди гострим ножем.`,
 M: (c, v) => `Зелена карта: завдає ${v} прямої шкоди важкою сокирою.`,
 O: (c, v) => `Зелена карта: завдає ${v} прямої шкоди латунним кастетом.`,
 R: (c, v) => `Синя карта: завдає ${v} прямої шкоди болтом арбалета.`,
 U: (c, v) => `Синя карта: завдає ${v} прямої шкоди стрілою з лука.`,
 V: (c, v) => `Синя карта: завдає ${v} прямої шкоди шипованою булавою.`,
 X: (c, v) => `Синя карта: завдає ${v} прямої шкоди ударом молота.`,
 Q: (c, v) => `Синя карта: завдає ${v} шкоди, або ${v + 6}, якщо ціль під будь-яким дебафом.`,
 Y: (c, v) => `Фіолетова карта: два швидкі удари по ${v / 2} шкоди поспіль (разом ${v}).`,
 Z: (c, v) => `Фіолетова карта: завдає ${v} шкоди та пробиває блок Егіди — захисна спецкарта її не зупиняє.`,
 1: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v)} HP.`,
 2: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v)} HP.`,
 3: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP.`,
 4: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP.`,
 5: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP.`,
 6: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v)} HP; якщо твоє здоров'я нижче 30 HP, дає +${healAmt(v + 7)} HP.`,
 7: (c, v) => `Фіолетова карта: завдає ${v} прямої шкоди; якщо у суперника більше HP, ніж у тебе, додатково знімає половину різниці (до +14 HP, разом до ${v + 14}).`,
 8: (c, v) => `Фіолетова карта здоров'я: відновлює +${healAmt(v)} HP одразу, накладає регенерацію +${healAmt(8)} HP на ${2 + durBonus()} кола та зменшує силу наступної атаки ворога на −5 HP.`,
 9: (c, v) => `Легендарна карта: завдає ${v} прямої шкоди основній цілі; якщо за столом більше двох гравців, клинок розколюється на золоті уламки й додатково вражає всіх інших суперників по ${dmgAmt(10, c)} HP.`,
 0: (c, v) => `Червона карта: завдає ${v} шкоди супернику золотою хваткою та миттєво відновлює +${healAmt(15, c)} HP власнику.`,
 α: (c, v) => `Зелена карта: завдає ${v} прямої шкоди каменем із мисливської пращі.`,
 β: (c, v) => `Зелена карта: завдає ${v} прямої шкоди гострим дзьобом гарпії.`,
 γ: (c, v) => `Зелена карта: завдає ${v} прямої шкоди масивним гранітним молотком муляра.`,
 δ: (c, v) => `Зелена карта: завдає ${v} прямої шкоди легким метальним дротиком пельтаста.`,
 ε: (c, v) => `Зелена карта: завдає ${v} прямої шкоди зазубреним кривим ножем найманця.`,
 ζ: (c, v) => `Синя карта: завдає ${v} шкоди, або ${v + 4} шкоди (МОРОЗ), якщо на цілі немає жодних активних статусів.`,
 η: (c, v) => `Синя карта: завдає ${v} шкоди та ігнорує легкі ослаблення атаки (охолодження, слабкість, мороз −50%), але не пробиває важкі щити й дзеркала.`,
 θ: (c, v) => `Фіолетова карта: завдає ${v} шкоди; якщо у ворога ≤ 40 HP, нитка долі обривається й удар завдає фатальні ${v + 8} шкоди.`,
 ι: (c, v) => `Фіолетова карта: завдає ${v} шкоди та накладає «Дезорієнтацію» ${UI_IC.vortex} на 1 хід — наступна карта лікування ворога відновить лише 50% від номіналу.`,
 κ: (c, v) => `Червона карта: завдає ${v} шкоди; якщо у тебе самого ≤ 50 HP, лють бога війни додає +10 HP (разом ${v + 10} шкоди).`,
 λ: (c, v) => `Червона карта: завдає ${v} шкоди; якщо на ворогу висить будь-який негативний статус, розбиває його й завдає +12 HP чистої магматичної шкоди зверху.`,
 μ: (c, v) => `Червона карта: завдає ${v} шкоди та накладає Отруту (−15 HP на ${2 + durBonus()} кола), але знімає −8 HP із самого нападника через токсичну віддачу.`,
 ν: (c, v) => `Червона карта: завдає ${v} шкоди; якщо ворог у цій дуелі вже розігрував лікування/регенерацію або має активний хіл, завдає ще +8 HP (разом ${v + 8}).`,
 ξ: (c, v) => `Легендарна карта: удар блискавкою на ${v} шкоди, який знімає всі позитивні бафи, щити й регенерацію цілі; якщо у ворога було ≥ 2 активні статуси/бафи — завдає додаткові +15 HP (разом ${v + 15}).`,
 ω: (c, v) => `Легендарна карта: завдає ${v} шкоди; якщо у ворога ≤ 35 HP — миттєво добиває крізь дрібні щити. Якщо ворог виживає — забирає 1 випадкову карту з його руки тобі.`,
 π: (c, v) => `Зелена карта здоров’я: миттєво відновлює +${healAmt(v, c)} HP золотим колоском ячменю.`,
 ρ: (c, v) => `Зелена карта здоров’я: миттєво відновлює +${healAmt(v, c)} HP польовою ромашкою.`,
 σ: (c, v) => `Зелена карта здоров’я: миттєво відновлює +${healAmt(v, c)} HP цілющим коренем женьшеню.`,
 τ: (c, v) => `Синя карта здоров’я: відновлює +${healAmt(v, c)} HP; якщо це твоя перша карта лікування в бою, додає ще +${healAmt(6, c)} HP (разом +${healAmt(v + 6, c)} HP).`,
 υ: (c, v) => `Синя карта здоров’я: відновлює +${healAmt(v, c)} HP; якщо твоє поточне HP нижче, ніж у ворога, відновлює +${healAmt(v + 7, c)} HP.`,
 φ: (c, v) => `Фіолетова карта здоров’я: відновлює +${healAmt(v, c)} HP та копіює 25% від останнього лікування суперника в цьому бою як бонус (до +${healAmt(10, c)} HP).`,
 χ: (c, v) => `Фіолетова карта здоров’я: відновлює +${healAmt(v, c)} HP одразу та запалює тепле вогнище на +${healAmt(6, c)} HP щокола (${2 + durBonus()} кола), але не лікує в кола під дією «Горіння».`,
 ψ: (c, v) => `Фіолетова карта здоров’я: відновлює +${healAmt(v, c)} HP; якщо твоє здоров’я ≤ 45 HP, знімає 1 активний негативний статус, не чіпаючи позитивні бафи.`,
 Γ: (c, v) => `Фіолетова карта здоров’я: відновлює +${healAmt(v, c)} HP; якщо ти вже розігрував карту атаки цього кола, додає +${healAmt(8, c)} HP (разом +${healAmt(v + 8, c)} HP).`,
 Δ: (c, v) => `Червона карта здоров’я: миттєво відновлює +${healAmt(v, c)} HP та накладає жертву, яка забирає −8 HP у суперника наприкінці поточного кола.`,
 Φ: (c, v) => `Червона карта здоров’я: відновлює +${healAmt(v, c)} HP та дає імунітет до «Горіння» на 2 кола; якщо ти вже гориш, гасить полум’я й додає +${healAmt(10, c)} HP (разом +${healAmt(v + 10, c)} HP).`,
 Ω: (c, v) => `Легендарна карта здоров’я: миттєво відновлює +${healAmt(v, c)} HP, дає регенерацію +${healAmt(12, c)} HP на ${3 + durBonus()} кола та пасив «Коріння Життя» (1 раз за бій рятує при падінні HP до 0, відновлюючи до 15 HP).`,
 m: () => `Перший номер (реактивно): миттєво перехоплює вхідну атаку або отруту й дзеркально відбиває 100% назад в атакуючого.`,
 z: (c, v) => `Завдає ${v} шкоди й оглушує ціль: вона пропускає свій хід.`,
 x: (c, v) => `Межа смерті: завдає ${dmgAmt(v, c)} шкоди, а якщо у цілі ≤ 30 HP — страчує на ${dmgAmt(65 + (c.b || 0), c)} шкоди! За добивання цілі відновлює +${healAmt(15, c)} HP.`,
 u: (c, v) => `Ультимейт «Хускад»: шкода дорівнює твоєму втраченому HP (100 − HP = ${v}).`,
 w: () => `Ультимейт «Дивна угода»: ви з опонентом міняєтеся всіма картами на руках!`,
 k: (c, v) => `Легендарна карта шкоди: Сковорода б’є ціль по голові на ${v} шкоди.`,
 b: (c, v) => `Легендарна карта шкоди: барабан гримить і розбивається об голову цілі на ${v} шкоди.`,
 i: () => `Перший номер (реактивно): «Крижаний панцир» миттєво спрацьовує на вхідну атаку (ти отримуєш 40% шкоди, а 60% відбивається кригою у нападника), а на власному кроці заморожує спецкарту ворога на 1 хід.`,
 r: () => `Легендарна карта здоров’я: +${healAmt(30)} HP одразу і +${healAmt(10)} HP щокола до кінця гри. Навколо тебе повільно літають три криваві камені.`,
 Σ: (c) => `Сліпуче самолюбство: якщо остання зіграна карта опонента в раунді — атака, завдає йому 75% її шкоди; якщо лікування — лікує тебе на 100% її значення; інакше дає +${healAmt(22, c)} HP та +12 броні.`,
 Θ: (c, v) => `Петля часу: завдає ${dmgAmt(v, c)} шкоди та накладає «Викривлення часу» — блокує найсильнішу карту шкоди в руці ворога на 1 хід, знижує її базову силу на −25% до кінця матчу та подовжує всі негативні ефекти на +1 раунд.`,
 Λ: (c) => `Перший номер (реактивно): миттєво зменшує вхідну шкоду дуелі на 65% ще до власного ходу, а на своєму кроці повністю очищає всі дебафи (+${healAmt(18, c)} HP за наявності дебафа) та замінює 1 найслабшу карту в руці.`,
 Ψ: (c, v) => `Легендарна спецкарта: ти втрачаєш 15 HP, але завдаєш ${dmgAmt(v, c)} шкоди; якщо після цього у тебе залишилося ≤ 35 HP, додатково відновлюєш +${healAmt(15, c)} HP (ефект віддачі темряви).`,
 Π: () => `Легендарна спецкарта: оновлює твою руку новими картами й дає +15 до сили першої зіграної атаки або лікування в цьому раунді.`,
 Ξ: (c) => `Перший номер (реактивно): «Примарний крок» миттєво спрацьовує на вхідну атаку — 65% шанс повністю ухилитися й контратакувати на ${dmgAmt(20, c)} шкоди; при провалі (35%) відновлює +${healAmt(15, c)} HP після удару, якщо ти вижив.`,
 Υ: (c) => `Поклик безодні: викрадає найсильнішу карту лікування або захисту з руки ворога та додає її тобі (замінюючи найслабшу при повній руці); якщо таких карт немає — завдає ${dmgAmt(30, c)} прямої шкоди.`,
 Χ: (c, v) => `Потрійне розтерзання (3 укуси по ${dmgAmt(Math.round(v / 3), c)} шкоди): 1-й укус знімає щити й захисні бафи цілі, 2-й накладає кровотечу (−6 HP × ${2 + durBonus()} раунди), 3-й завдає чистої шкоди напряму в HP.`,
 Б: (c, v) => `Зелена карта: завдає ${v} прямої шкоди бронзовим списом гопліта.`,
 Д: (c, v) => `Зелена карта: завдає ${v} прямої шкоди срібною стрілою Артеміди.`,
 Г: (c, v) => `Зелена карта: завдає ${v} прямої шкоди таранним ударом щита гопліта.`,
 П: (c, v) => `Зелена карта: завдає ${v} шкоди; якщо ти ходиш першим у дуелі, завдає ${v + 3} шкоди.`,
 Ц: (c, v) => `Зелена карта: завдає ${v} шкоди одразу та накладає «Кровотечу» ${UI_IC.blood} (−4 HP щокола протягом ${2 + durBonus()} раундів).`,
 Ж: (c, v) => `Зелена карта: завдає ${v} шкоди; якщо на ворогу активний щит (Панцир, Шипи, Щит Гермеса) — завдає +3 шкоди (${v + 3}), а по Егіді пробиває іскрою на 3 шкоди.`,
 Ш: (c, v) => `Зелена карта: завдає ${v} шкоди та змиває 1 позитивний ефект (баф) суперника.`,
 Ю: (c, v) => `Зелена карта: завдає ${v} шкоди та зменшує лікування ворога в цьому раунді на 30%.`,
 Ф: (c, v) => `Синя карта: завдає ${v} шкоди, а якщо у тебе менше 40 HP — спалахує крилами Фенікса на ${v + 7} шкоди!`,
 Й: (c, v) => `Фіолетова карта: завдає ${v} шкоди та миттєво підриває всю отруту й кровотечу на цілі за подвійною шкодою (×2), знімаючи ці дебафи.`,
 И: (c, v) => `Фіолетова карта: завдає ${v} шкоди + додає шкоду, втрачену тобою у попередньому раунді (до +12, разом до ${v + 12}).`,
 Ч: (c, v) => `Фіолетова карта: кидає 2 кубики й завдає 10–28 шкоди. При дублі завдає максимальні 28 шкоди та лікує тебе на +${healAmt(6)} HP!`,
 Щ: (c, v) => `Червона карта: завдає ${v} шкоди, а якщо у руці ворога більше карт лікування, ніж у тебе — б'є на ${v + 10} шкоди!`,
 Я: (c, v) => `Червона карта: завдає ${v} шкоди + 5 за кожну карту, яку ворог уже зіграв у цьому матчі (макс. +15, до ${v + 15}).`,
 Ї: (c, v) => `Червона карта: завдає ${v} шкоди та розвідує до 2 випадкових карт у руці ворога на наступний раунд у віджеті «Око Афіни».`,
 Л: (c, v) => `Червона карта: завдає ${v} шкоди та накладає «Лабіринт» — наступного ходу суперник розігрує випадкову карту з руки наосліп!`,
 Є: () => `Легендарна карта: завдає 25–45 випадкової шкоди та накладає 3 різні ефекти з 5 (отрута 4×2, горіння 4×2, заморозка, вампіризм 35%, очищення бафів).`,
 Ґ: (c, v) => `Легендарна карта: завдає ${v} шкоди. Поки лежить у руці, наприкінці кожного раунду її базова сила зростає на +5 (до максимуму 55).`,
 б: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v, c)} HP (або +${healAmt(v + 4, c)} HP, якщо в минулому колі ти отримав шкоду від ворога).`,
 г: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v, c)} HP та дає +4 тимчасового щита на 1 хід (зникає на початку твого наступного ходу, якщо не був збитий).`,
 д: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v, c)} HP; якщо на момент розіграшу в тебе немає активної регенерації — накладає відкладене зцілення (+${healAmt(5, c)} HP на початку наступного кола).`,
 ж: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v, c)} HP + додатково +2 HP за кожну карту лікування, зіграну тобою раніше в цьому матчі.`,
 з: (c, v) => `Зелена карта здоров'я: відновлює +${healAmt(v, c)} HP та скорочує тривалість усіх активних негативних ефектів на тобі на 1 коло (якщо тривалість ≤ 0 — ефект одразу знімається).`,
 и: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v, c)} HP та дає +7 щита; якщо на тобі вже є будь-який активний щит (> 0) — бонус подвоюється до +14 щита.`,
 й: (c, v) => `Синя карта здоров'я: відновлює +${healAmt(v, c)} HP одразу та накладає «Лісовий спокій» до кінця кола — якщо ворог не завдасть тобі шкоди по HP за це коло, відновлює ще +${healAmt(11, c)} HP!`,
 л: (c, v) => `Фіолетова карта здоров'я: відновлює +${healAmt(v, c)} HP; якщо перед лікуванням у тебе < 35 HP — відновлює +${healAmt(v + 10, c)} HP та дає баф +5 до шкоди твоєї наступної атаки.`,
 м: (c, v) => `Фіолетова карта здоров'я: відновлює +${healAmt(v, c)} HP та підвищує 1 випадкову зелену або синю карту в твоїй руці на +1 рідкість до кінця матчу з пропорційним посиленням її сили.`,
 п: (c, v) => `Червона карта здоров'я: відновлює +${healAmt(v, c)} HP та накладає «Кам'яну шкіру» на 2 кола — будь-яка вхідна атака по тобі зменшується на 5 одиниць шкоди (мін. до 0).`,
 ф: (c, v) => `Червона карта здоров'я: відновлює +${healAmt(v, c)} HP та накладає баф «Драконяча кров» — наступна зіграна тобою карта лікування спрацює двічі (100% + одразу 50% сили).`,
 ц: (c, v) => `Червона карта здоров'я: відновлює +${healAmt(v, c)} HP та заряджає блискавкою найслабшу карту атаки в твоїй руці, назавжди додаючи +10 до її шкоди в цьому матчі.`,
 ч: (c, v) => `Легендарна карта здоров'я: відновлює +${healAmt(v, c)} HP та назавжди збільшує твій максимум здоров'я в цьому бою на +15 HP (стекується з дарами Вівтаря у Турнірі).`,
 ш: (c, v) => `Легендарна карта здоров'я: відновлює +${healAmt(v, c)} HP, дає +15 щита та трансмутує всі активні дебафи на тобі — знімає кожен негативний ефект і накладає за кожен регенерацію +${healAmt(9, c)} HP/коло на 2 кола.`,
 щ: (c, v) => `Легендарна карта здоров'я: відновлює +${healAmt(v, c)} HP та накладає постійну ауру до кінця бою — усі твої майбутні карти лікування та їх миттєве зцілення сильніші на +25%.`
};


function stsHtml(i, p) {
 if (!p.alive) return "";
 const fx = p.fx || [], out = [];
 const tlCls = p.timeWarp > 0 ? " time-locked" : "";
 const chip = (k, ic, txt, extra, cls = "") => ({ k, html: `<span class="st ${k}${cls}" data-p="${i}" data-k="${k}"><em>${ic}</em>${txt}${extra || ""}</span>` });
 if (p.shellDef > 0) out.push(chip("sh", UI_IC.shield, "25%"));
 if (p.iceArmor > 0) out.push(chip("ia", UI_IC.snow, "60%⇄"));
 if (p.hermesShadow > 0) out.push(chip("hs", UI_IC.wing, "65%"));
 if (p.forgeBuff > 0) out.push(chip("fg", UI_IC.fire, "+25%"));
 if (p.stoneSkinRounds > 0) out.push(chip("ss", UI_IC.shield, `−5(${p.stoneSkinRounds})`));
 if (p.dragonBloodActive > 0) out.push(chip("db", UI_IC.blood, "×1.5"));
 if (p.valkyrieBuff > 0) out.push(chip("vk", UI_IC.wing, `+${p.valkyrieBuff}`));
 if (p.delayedHeal > 0) out.push(chip("dh", UI_IC.flask, `+${p.delayedHeal}`));
 if (p.forestMossPending > 0) out.push(chip("fm", UI_IC.leaf, "+11"));
 if (p.eternalYouthBonus > 0) out.push(chip("ey", UI_IC.fountain, "+25%"));
 if (p.frost) out.push(chip("fz", UI_IC.snow, "1"));
 if (p.specFreeze > 0) out.push(chip("sfz", UI_IC.snow, "СПЕЦ"));
 const bnFx = fx.filter(f => f.t === "b");
 if (bnFx.length) out.push(chip("bn", UI_IC.fire, Math.max(...bnFx.map(f => f.left)), bnFx.length > 1 ? `<span class="x">×${bnFx.length}</span>` : "", tlCls));
 if (p.thorn > 0) out.push(chip("th", UI_IC.rose, "35%"));
 if (p.weak) out.push(chip("wk", UI_IC.heart, "30%"));
 if (p.atkDebuff) out.push(chip("ib", UI_IC.snow + UI_IC.swords, String(p.atkDebuff)));
 if (p.noHeal > 0) out.push(chip("hb", UI_IC.chain, String(p.noHeal)));
 if (p.slow > 0) out.push(chip("sl", UI_IC.hourglass, String(p.slow)));
 if (p.revHeal > 0) out.push(chip("rh", UI_IC.brokenHeart, String(p.revHeal)));
 if (p.disorient > 0) out.push(chip("ds", UI_IC.vortex, String(p.disorient)));
 if (p.boreasCut > 0) out.push(chip("br", UI_IC.wind, "−30%"));
 if (p.labyrinth > 0) out.push(chip("lab", UI_IC.maze, "1"));
 const pz = fx.filter(f => f.t === "p");
 if (pz.length) out.push(chip("pz", UI_IC.skull, Math.max(...pz.map(f => f.left)), pz.length > 1 ? `<span class="x">×${pz.length}</span>` : "", tlCls));
 const bldFx = fx.filter(f => f.t === "bld");
 if (bldFx.length) out.push(chip("bld", UI_IC.blood, Math.max(...bldFx.map(f => f.left)), bldFx.length > 1 ? `<span class="x">×${bldFx.length}</span>` : "", tlCls));
 if (fx.some(f => f.blad)) out.push(chip("bl", UI_IC.heart, "∞"));
 if (p.burnImmune > 0) out.push(chip("bi", UI_IC.fireShield, String(p.burnImmune)));
 if (p.lifeRoot > 0) out.push(chip("lr", UI_IC.tree, "1"));
 const scFx = fx.filter(f => f.t === "sc");
 if (scFx.length) out.push(chip("sc", UI_IC.chalice, String(scFx.reduce((a, f) => a + f.v, 0))));
 const rg = fx.filter(f => f.t === "g" && !f.blad);
 if (rg.length) out.push(chip("rg", UI_IC.plus, Math.max(...rg.map(f => f.left)), rg.length > 1 ? `<span class="x">×${rg.length}</span>` : "", tlCls));
 if (p.timeWarp > 0 || (p.hand || []).some(c => (c.twLock || 0) > 0)) out.push(chip("tl", UI_IC.chrono, "1"));
 if (p.fortuneBonus > 0) out.push(chip("fb", UI_IC.wheel, `+${p.fortuneBonus}`));
 if (out.length <= 4) return out.map(x => x.html).join("");
 const vis = out.slice(0, 3).map(x => x.html);
 const hiddenKeys = out.slice(3).map(x => x.k).join(",");
 vis.push(`<span class="st st-more" data-p="${i}" data-k="__more" data-more="${hiddenKeys}">+${out.length - 3}</span>`);
 return vis.join("");
}
function statusInfo(i, k) {
 const p = P[i]; if (!p) return null;
 const fx = p.fx || [];
 if (k === "sh") return { t: `${UI_IC.shield} Панцир Черепахи`, d: "Позитивний ефект: наступна атака суперника по тобі завдасть на 25% менше шкоди." };
 if (k === "ia") return { t: `${UI_IC.snow} Крижаний панцир`, d: "Позитивний ефект: наступна вхідна атака ворога завдає лише 40% шкоди, а 60% миттєво відбивається назад у нападника крижаною шкодою." };
 if (k === "hs") return { t: `${UI_IC.wing} Тінь Гермеса`, d: "Позитивний ефект: при наступній атаці 65% шанс повністю ухилитися та контратакувати на 20 шкоди; при провалі (35%) відновлює +15 HP після удару, якщо ти вижив." };
 if (k === "fg") return { t: `${UI_IC.fire} Розжарена зброя (Гефест)`, d: "Позитивний ефект: наступна карта шкоди, яку зіграє цей гравець, отримує +25% до шкоди." };
 if (k === "dh") return { t: `${UI_IC.flask} Відкладене зцілення (Фляга мандрівника)`, d: `Позитивний ефект: на початку наступного кола відновить +${p.delayedHeal} HP.` };
 if (k === "fm") return { t: `${UI_IC.leaf} Лісовий спокій (Лісовий мох)`, d: "Позитивний ефект: якщо ворог не завдасть шкоди по HP до кінця цього кола — наприкінці кола відновиться +11 HP." };
 if (k === "vk") return { t: `${UI_IC.wing} Благословення Валькірії`, d: `Позитивний ефект: наступна атака цього гравця отримає +${p.valkyrieBuff} до шкоди.` };
 if (k === "ss") return { t: `${UI_IC.shield} Кам'яна шкіра (Серце Голема)`, d: `Позитивний ефект: будь-яка вхідна атака по цьому гравцю зменшується на 5 шкоди (залишилось кіл: ${p.stoneSkinRounds}).` };
 if (k === "db") return { t: `${UI_IC.blood} Драконяча кров`, d: "Позитивний ефект: наступна зіграна карта лікування спрацює двічі — на 100% та одразу слідом на 50% сили!" };
 if (k === "ey") return { t: `${UI_IC.fountain} Вічна молодість`, d: "Постійна аура до кінця бою: усі майбутні карти лікування та їх миттєве зцілення сильніші на +25%." };
 if (k === "fz") return { t: `${UI_IC.snow} Заморозка`, d: "На наступний хід цього гравця його карти шкоди діють лише на 50% сили, а спецкарту він викласти не може — вона блокується." };
 if (k === "sfz") return { t: `${UI_IC.snow} Блок спецкарт (Крижаний Щит)`, d: "На наступний хід цей гравець не може розіграти спецкарту — вона заморожена на 1 хід." };
 if (k === "pz") {
 const z = fx.filter(f => f.t === "p"); if (!z.length) return null;
 const dm = z.reduce((a, f) => a + f.v, 0), L = Math.max(...z.map(f => f.left));
 return { t: `${UI_IC.skull} Отрута`, d: `−${dm} HP наприкінці кожного кола. Залишилось кіл: ${L}${z.length > 1 ? ` (накладень: ${z.length}, вони складаються)` : ""}. Число на іконці зменшується щокола. Щит блокує отруту, Щит Персея повертає її.` };
 }
 if (k === "bn") {
 const z = fx.filter(f => f.t === "b"); if (!z.length) return null;
 const dm = z.reduce((a, f) => a + f.v, 0), L = Math.max(...z.map(f => f.left));
 return { t: `${UI_IC.fire} Горіння`, d: `Завдає −${dm} HP наприкінці кола. Залишилось кіл: ${L}.` };
 }
 if (k === "th") return { t: `${UI_IC.rose} Шипи`, d: `Наступні удари (залишилось: ${p.thorn}) повертають 35% шкоди нападнику.` };
 if (k === "wk") return { t: `${UI_IC.heart} Приборкання Чирви`, d: "Наступна дія ослаблена на 30% (шкода або лікування)." };
 if (k === "ib") return { t: `${UI_IC.snow}${UI_IC.swords} Крижана голка`, d: `Наступна атака цього гравця ослаблена на ${p.atkDebuff}. Знімається після першого удару.` };
 if (k === "hb") return { t: `${UI_IC.chain} Кайдани Фантома`, d: "Блок зцілення: наступне лікування або регенерація цього гравця повністю згорає без відновлення HP." };
 if (k === "sl") return { t: `${UI_IC.hourglass} Смола Аїда (Уповільнення)`, d: "Наступна дія цього гравця втрачає пріоритет: у своїй наступній дуелі він ходить другим, навіть якщо мав атакувати першим." };
 if (k === "rh") return { t: `${UI_IC.brokenHeart} Зворотне зцілення (Прокляття Ереба)`, d: "Наступне лікування чи регенерація цього гравця перетворюється на пряму шкоду!" };
 if (k === "ds") return { t: `${UI_IC.vortex} Дезорієнтація (Вихор Скілли)`, d: "Наступна карта лікування цього гравця відновить лише 50% від номіналу." };
 if (k === "br") return { t: `${UI_IC.wind} Вітер Борея`, d: "Лікування цього гравця в поточному раунді зменшено на 30%." };
 if (k === "lab") return { t: `${UI_IC.maze} Лабіринт Дедала`, d: "Дезорієнтація: наступного ходу гравець не може обрати карту вручну — випадкова карта з руки розігрується наосліп!" };
 if (k === "bld") {
 const z = fx.filter(f => f.t === "bld"); if (!z.length) return null;
 const dm = z.reduce((a, f) => a + f.v, 0), L = Math.max(...z.map(f => f.left));
 return { t: `${UI_IC.blood} Кровотеча (Укус Цербера)`, d: `−${dm} HP наприкінці кожного кола. Залишилось раундів: ${L}.` };
 }
 if (k === "tl") return { t: `${UI_IC.chrono} Викривлення часу (Кайдани Кроноса)`, d: "Найсильніша карта шкоди в руці заблокована піском часу на 1 хід і назавжди ослаблена на −25%, а всі негативні ефекти подовжено на +1 раунд." };
 if (k === "fb") return { t: `${UI_IC.wheel} Благословення Фортуни (Колесо Фортуни)`, d: `Перша зіграна атака або карта лікування отримає +${p.fortuneBonus} до сили.` };
 if (k === "bl") return { t: `${UI_IC.heart} Блад`, d: "+10 HP наприкінці кожного кола до кінця гри. Знак ∞ — ефект вічний, таймера немає." };
 if (k === "bi") return { t: `${UI_IC.fireShield} Імунітет до горіння (Кров Саламандри)`, d: `Позитивний ефект: блокує накладання та шкоду «Горіння». Залишилось кіл: ${p.burnImmune}.` };
 if (k === "lr") return { t: `${UI_IC.tree} Коріння Життя (Дерево Життя)`, d: "Позитивний пасив (1 раз за партію): якщо твоє здоров’я впаде до 0, ти не гинеш — HP миттєво відновлюється до 15, а ефект згорає." };
 if (k === "sc") {
 const z = fx.filter(f => f.t === "sc"); if (!z.length) return null;
 const dm = z.reduce((a, f) => a + f.v, 0);
 return { t: `${UI_IC.chalice} Жертовна нитка (Жертовний Кубок)`, d: `Відкладене виснаження: наприкінці поточного кола зніме −${dm} HP.` };
 }
 if (k === "rg") {
 const z = fx.filter(f => f.t === "g" && !f.blad); if (!z.length) return null;
 const hl = z.reduce((a, f) => a + f.v, 0), L = Math.max(...z.map(f => f.left));
 const hasHestia = z.some(f => f.hestia);
 return { t: `${UI_IC.plus} Відновлення`, d: `+${hl} HP наприкінці кожного кола. Залишилось кіл: ${L}.${hasHestia ? " Вогнище Гестії не лікує під час «Горіння»." : ""} Число на іконці зменшується щокола.` };
 }
 return null;
}

function initWheel(h) {
 if (window.innerWidth <= 767) return;
 if (h.dataset.wheel) return;
 h.dataset.wheel = "1";
 let down = false, dragged = false, sx = 0, sy = 0, s0 = 0, pid = null, lastX = 0, lastT = 0, vel = 0, flickUpCard = null;

 h.addEventListener("wheel", ev => {
 if (isDesktopHand()) return;
 ev.preventDefault();
 const d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
 const maxIdx = Math.max(0, h.children.length - 1);
 h._sel = Math.max(-0.35, Math.min(maxIdx + 0.35, (h._sel ?? 0) + d / 65));
 layoutWheel(h);
 clearTimeout(h._wt);
 h._wt = setTimeout(() => snapWheel(h, h._sel), 130);
 }, { passive: false });

 h.addEventListener("pointerdown", ev => {
 if (isDesktopHand()) return;
 down = true; dragged = false; pid = ev.pointerId;
 sx = lastX = ev.clientX; sy = ev.clientY; s0 = h._sel ?? 0; lastT = performance.now(); vel = 0;
 flickUpCard = ev.target && ev.target.closest ? ev.target.closest(".card") : null;
 });
 h.addEventListener("pointermove", ev => {
 if (!down || isDesktopHand()) return;
 const dx = ev.clientX - sx, dy = ev.clientY - sy;
 if (!dragged && dy < -38 && Math.abs(dy) > Math.abs(dx) * 1.4 && flickUpCard) {
 down = false;
 hideTip();
 flickUpCard.click();
 flickUpCard = null;
 return;
 }
 if (!dragged && Math.abs(dx) > 6) {
 dragged = true;
 h.classList.add("dragging");
 try { h.setPointerCapture(pid); } catch (e) {}
 }
 if (!dragged) return;
 const now = performance.now();
 vel = (ev.clientX - lastX) / Math.max(1, now - lastT);
 lastX = ev.clientX; lastT = now;
 const maxIdx = Math.max(0, h.children.length - 1);
 let next = s0 - dx / WHEEL_PX;
 if (next < 0) next *= 0.35;
 else if (next > maxIdx) next = maxIdx + (next - maxIdx) * 0.35;
 h._sel = next;
 layoutWheel(h);
 });
 const release = () => {
 if (!down) return;
 down = false;
 if (!dragged) return;
 h.classList.remove("dragging");
 h.dataset.justDragged = "1";
 setTimeout(() => { delete h.dataset.justDragged; }, 0);
 if (performance.now() - lastT > 80) vel = 0;
 snapWheel(h, (h._sel ?? 0) - vel * 160 / WHEEL_PX);
 };
 h.addEventListener("pointerup", release);
 h.addEventListener("pointercancel", release);
 h.addEventListener("click", ev => {
 if (h.dataset.justDragged) { ev.stopPropagation(); ev.preventDefault(); }
 }, true);
}

function layoutWheel(h) {
 initWheel(h);
 const cards = [...h.children];
 const n = cards.length;
 if (!n) return;

 // На ПК (768px+): усі карти відкрито в один ряд без прокрутки та обрізання (при великій руці плавно зсуваються)
 if (isDesktopHand()) {
 const mid = (n - 1) / 2;
 const vw = window.innerWidth || 1200;
 const cw = vw >= 1200 ? 98 : 90;
 const avail = Math.max(320, vw - 44);
 const gapSum = cards.reduce((acc, el, i) => acc + (i > 0 ? (el.classList.contains("gap") ? 14 : 6) : 0), 0);
 const naturalW = n * cw + gapSum;
 const overlap = (n > 1 && naturalW > avail) ? Math.min(cw * 0.52, (naturalW - avail) / (n - 1)) : 0;
 cards.forEach((el, i) => {
 const diff = i - mid;
 const rot = diff * (n > 9 ? 1.15 : 1.55);
 const y = Math.min(11, Math.pow(Math.abs(diff), 1.55) * 0.85);
 el.classList.remove("active-fan");
 el.style.removeProperty("--wx");
 el.style.setProperty("--wy", y.toFixed(1) + "px");
 el.style.setProperty("--wr", rot.toFixed(2) + "deg");
 el.style.setProperty("--ws", "1");
 if (overlap > 0 && i > 0) {
  const baseGap = el.classList.contains("gap") ? 14 : 6;
  el.style.marginLeft = (baseGap - 6 - overlap).toFixed(1) + "px";
 } else {
  el.style.removeProperty("margin-left");
 }
 el.style.zIndex = String(i + 1);
 el.style.opacity = "1";
 el.style.pointerEvents = "";
 });
 return;
 }

 // На телефоні (<768px): чистий 4-слотовий док зі свайпом (без віяла)
 cards.forEach((el, i) => {
  el.classList.remove("active-fan");
  el.style.removeProperty("--wx");
  el.style.removeProperty("--wy");
  el.style.removeProperty("--wr");
  el.style.removeProperty("--ws");
  el.style.removeProperty("margin-left");
  el.style.zIndex = String(i + 1);
  el.style.opacity = "1";
  el.style.pointerEvents = "";
 });
}

function snapWheel(h, to) {
 if (isDesktopHand()) return;
 const n = h.children.length;
 h._sel = Math.max(0, Math.min(Math.max(0, n - 1), Math.round(to)));
 layoutWheel(h);
}

let _pickedCardIdx = -1;
let _cardUidSeq = 1;

function getDuelOpponentForHand() {
 if (!P || P.length < 2) return null;
 if (CU && CU.a === 0 && CU.d > 0 && P[CU.d] && P[CU.d].alive) return P[CU.d];
 if (CU && CU.d === 0 && CU.a > 0 && P[CU.a] && P[CU.a].alive) return P[CU.a];
 return P.find((x, idx) => idx > 0 && x && x.alive) || null;
}

function getCardCondState(c, p0, foe, hexed) {
 if (!c || !p0 || c.pz > 0 || c.twLock > 0) return "";
 const t = c.t;
 // Атакувальні та спец-умови
 if (t === "x" && foe && foe.hp <= 30) return "СТРАТА";
 if (t === "ω" && foe && foe.hp <= 35) return "СТРАТА";
 if (t === "Ф" && p0.hp < 40) return "−18!";
 if (t === "L" && p0.hp < 50) return "−42!";
 if (t === "κ" && p0.hp <= 50) return "−42!";
 if (t === "u" && p0.hp <= 55) return `−${Math.max(0, 100 - p0.hp)}!`;
 if (t === "Ψ" && p0.hp > 15 && p0.hp <= 50) return "ВІДДАЧА";
 if (t === "θ" && foe && foe.hp <= 40) return "−30!";
 if (t === "D" && foe && foe.hp > 80) return "−22!";
 if (t === "7" && foe && foe.hp > p0.hp + 4) return `+${Math.min(14, Math.floor((foe.hp - p0.hp) / 2))}!`;
 if (t === "Q" && foe && hasAnyDebuff(foe)) return "−21!";
 if (t === "λ" && foe && hasAnyDebuff(foe)) return "+12!";
 if (t === "Й" && foe && (foe.fx || []).some(f => f.t === "p" || f.t === "bld")) return "ДЕТОН!";
 if (t === "ζ" && foe && !hasAnyStatus(foe)) return "−21!";
 if (t === "ν" && foe && (foe.healedInMatch || (foe.fx || []).some(f => f.t === "g"))) return "−44!";
 if (t === "ξ" && foe && Object.keys(EFFECT_DEFS).filter(k => EFFECT_DEFS[k].active(foe)).length >= 2) return "−60!";
 if (t === "Ж" && foe && (foe.shellDef > 0 || (foe.relicShield || 0) + (foe.tempShield || 0) > 0 || foe.thorn > 0 || foe.stoneSkinRounds > 0)) return "ПО ЩИТУ";
 if (t === "Ш" && foe && Object.keys(EFFECT_DEFS).some(k => EFFECT_DEFS[k].kind === "positive" && EFFECT_DEFS[k].active(foe))) return "ЗНЯТИ";
 if (t === "W" && p0.tookPrevDmg) return "−28!";
 if (t === "И" && (p0.lastRoundDmgTaken || 0) > 0) return `+${Math.min(12, p0.lastRoundDmgTaken)}!`;
 if (t === "Я" && foe && (foe.cardsPlayedCount || 0) > 0) return `+${Math.min(15, foe.cardsPlayedCount * 5)}!`;
 if (t === "Щ" && foe) {
  const fh = (foe.hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  const mh = (p0.hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  if (fh > mh) return "−35!";
 }
 if (t === "П" && CU && (CU.tar ? CU.d === 0 : CU.a === 0)) return "−12!";
 if (t === "j" && CU && (CU.tar ? CU.a === 0 : CU.d === 0)) return "−25!";
 if (t === "Ґ" && (c.heliosStacks || 0) >= 5) return "МАКС!";
 if (t === "Λ" && hasAnyDebuff(p0)) return "ОЧИСТ.";
 // Умови карт лікування (якщо не перетворені Колізеєм на атаку)
 if (!hexed) {
  if (t === "6" && p0.hp < 30) return "+20!";
  if (t === "H" && p0.hp < 40) return "+26!";
  if (t === "л" && p0.hp < 35) return "+29+5!";
  if (t === "ψ" && p0.hp <= 45 && hasAnyDebuff(p0)) return "ОЧИСТ.";
  if (t === "F" && !hasAnyDebuff(p0)) return "+21!";
  if (t === "τ" && !p0.healedInMatch) return "+22!";
  if (t === "υ" && foe && p0.hp < foe.hp) return "+22!";
  if (t === "φ" && foe && (foe.lastHeal || 0) > 0) return `+${Math.min(10, Math.round(foe.lastHeal * 0.25))}!`;
  if (t === "Γ" && p0.attackedThisRound) return "+25!";
  if (t === "Φ" && (p0.fx || []).some(f => f.t === "b")) return "+38!";
  if (t === "б" && (p0.lastRoundDmgTaken || 0) > 0) return "+14!";
  if (t === "д" && !(p0.fx || []).some(f => f.t === "g")) return "+8+5!";
  if (t === "з" && hasAnyDebuff(p0)) return "−1 КОЛО";
  if (t === "и" && (((p0.relicShield || 0) + (p0.tempShield || 0) > 0) || (p0.shellDef || 0) > 0 || (p0.iceArmor || 0) > 0)) return "×2 ЩИТ";
  if ((t === "n" || t === "ш") && hasAnyDebuff(p0)) return "ОЧИСТ.";
 }
 return "";
}

function patchHandCardInPlace(e, c, hp, isFrozen, hasForge, hasDragon, foe = null) {
 const sp = isSp(c.t);
 const hexed = isColosseumHex(c, hp);
 const isAstRes = !!(CUR_ARENA && CUR_ARENA.id === "astral" && c.r === ASTRAL_RARITY);
 const valHtml = String(cardLabel(c, hp));

 if (e._valHtml !== valHtml) {
   e._valHtml = valHtml;
   const vEl = e._vEl || (e._vEl = e.querySelector(".v"));
   if (vEl) {
     if (valHtml.indexOf("<") >= 0) vEl.innerHTML = valHtml;
     else vEl.textContent = valHtml;
   }
 }

 const hexFlag = hexed ? 1 : 0;
 if (e._hexFlag !== hexFlag) {
   e._hexFlag = hexFlag;
   e.classList.toggle("crimson-hex", hexed);
   e.classList.toggle("td", hexed || "dpkboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(c.t));
   e.classList.toggle("th", !hexed && HEAL_CARDS.includes(c.t));
   const fxEl = e.querySelector(".fx-pill");
   if (fxEl) {
     const fx = cardEffectMeta(c, hexed);
     fxEl.className = `fx-pill fx-${fx.kind}`;
     fxEl.title = fx.tip;
     fxEl.innerHTML = fx.ic;
   }
 }

 const astFlag = isAstRes ? 1 : 0;
 if (e._astFlag !== astFlag) {
   e._astFlag = astFlag;
   e.classList.toggle("astral-res", isAstRes);
 }

 const fgFlag = (hasForge && (hexed || (DMG_CARDS_ALL.includes(c.t) && c.t !== "f"))) ? 1 : 0;
 if (e._fgFlag !== fgFlag) {
   e._fgFlag = fgFlag;
   e.classList.toggle("forge-buffed", !!fgFlag);
   const fgEl = e.querySelector(".forge-tag");
   if (fgFlag && !fgEl) {
     e.insertAdjacentHTML("beforeend", `<span class="forge-tag">${UI_IC.fire}+25%</span>`);
   } else if (!fgFlag && fgEl) {
     fgEl.remove();
   }
 }

 const dbFlag = (hasDragon && !hexed && HEAL_CARDS.includes(c.t) && c.t !== "ф") ? 1 : 0;
 if (e._dbFlag !== dbFlag) {
   e._dbFlag = dbFlag;
   e.classList.toggle("dragon-buffed", !!dbFlag);
   const dbEl = e.querySelector(".dragon-tag");
   if (dbFlag && !dbEl) {
     e.insertAdjacentHTML("beforeend", `<span class="dragon-tag">${UI_IC.blood}×1.5</span>`);
   } else if (!dbFlag && dbEl) {
     dbEl.remove();
   }
 }

 const twNerfFlag = (c.twNerf && c.twNerf < 1) ? 1 : 0;
 if (e._twNerfFlag !== twNerfFlag) {
   e._twNerfFlag = twNerfFlag;
   e.classList.toggle("tw-nerfed", !!twNerfFlag);
 }

 const twVal = c.twLock > 0 ? c.twLock : 0;
 if (e._twVal !== twVal) {
   e._twVal = twVal;
   e.classList.toggle("time-locked-card", twVal > 0);
   const twOv = e.querySelector(".twov");
   if (twVal > 0 && !twOv) {
     e.insertAdjacentHTML("beforeend", `<div class="twov"><span class="twlock">${UI_IC.hourglass}</span><span class="twlbl">ЧАС</span></div>`);
   } else if (!twVal && twOv) {
     twOv.remove();
   }
 }

 if (c._heliosFlash) {
   e.classList.add("helios-charged");
   delete c._heliosFlash;
   const clearFl = () => e.classList.remove("helios-charged");
   if (window.MatchCleanup) MatchCleanup.setTimeout(clearFl, 950);
   else setTimeout(clearFl, 950);
 }

 const pzVal = c.pz > 0 ? c.pz : 0;
 if (e._pzVal !== pzVal) {
   e._pzVal = pzVal;
   e.classList.toggle("stone", pzVal > 0);
   let stOv = e.querySelector(".stoneov");
   if (pzVal > 0) {
     if (!stOv) {
       e.insertAdjacentHTML("beforeend", `<div class="stoneov"><span class="stlock">${UI_IC.stone}</span><span class="sttmr">${UI_IC.hourglass}<span class="st-n">${pzVal}</span></span></div>`);
     } else {
       const stN = stOv.querySelector(".st-n");
       if (stN) stN.textContent = String(pzVal);
       else stOv.innerHTML = `<span class="stlock">${UI_IC.stone}</span><span class="sttmr">${UI_IC.hourglass}<span class="st-n">${pzVal}</span></span>`;
     }
   } else if (stOv) {
     stOv.remove();
   }
 }

 const frzFlag = (isFrozen && sp) ? 1 : 0;
 if (e._frzFlag !== frzFlag) {
   e._frzFlag = frzFlag;
   e.classList.toggle("frz", !!frzFlag);
   const frzOv = e.querySelector(".frzov");
   if (frzFlag && !frzOv) {
     e.insertAdjacentHTML("beforeend", `<u class="frzov">${UI_IC.snow}</u>`);
   } else if (!frzFlag && frzOv) {
     frzOv.remove();
   }
 }

 const condLbl = getCardCondState(c, P[0], foe, hexed);
 if (e._condLbl !== condLbl) {
   e._condLbl = condLbl;
   e.classList.toggle("cond-ready", !!condLbl);
   let ct = e.querySelector(".cond-tag");
   if (condLbl) {
     if (!ct) {
       ct = document.createElement("span");
       ct.className = "cond-tag";
       e.appendChild(ct);
     }
     ct.textContent = condLbl;
   } else if (ct) {
     ct.remove();
   }
 }
}

function renderHand() {
 clearGhosts();
 const h = $("hand");
 if (!P[0] || (P[0].tourIdx ?? 0) !== 0) {
   h.innerHTML = "";
   h._handSig = "";
   h.style.display = "none";
   _pickedCardIdx = -1;
   return;
 }
 h.style.display = "";
 const handArr = P[0].hand;
 const total = handArr.length;
 const hp0 = P[0].hp;
 const isFrozen = !!(P[0].frost || P[0].specFreeze > 0);
 const hasForge = (P[0].forgeBuff || 0) > 0;
 const hasDragon = (P[0].dragonBloodActive || 0) > 0;
 const duelFoe = getDuelOpponentForHand();

 // Призначаємо стабільний _uid кожній карті для точкового DOM-патчингу без перегенерації
 const sigParts = new Array(total);
 for (let i = 0; i < total; i++) {
   const c = handArr[i];
   if (!c._uid) c._uid = _cardUidSeq++;
   sigParts[i] = `${c._uid}:${c.t}:${c.r}:${c.b ? 1 : 0}:${c.rarityScale || 1}`;
 }
 const nextSig = sigParts.join("|");

 // Швидкий шлях: склад руки не змінився — точково оновлюємо лише змінені числа/статуси!
 if (h._handSig === nextSig && h.children.length === total) {
   for (let i = 0; i < total; i++) {
     patchHandCardInPlace(h.children[i], handArr[i], hp0, isFrozen, hasForge, hasDragon, duelFoe);
   }
   return;
 }

 h._handSig = nextSig;
 h.innerHTML = "";
 _pickedCardIdx = -1;
 if (h._sel === undefined || total >= 10) {
  h._sel = (total - 1) / 2;
 } else {
  h._sel = Math.max(0, Math.min(Math.max(0, total - 1), Math.round(h._sel)));
 }

 const isMobile = () => window.innerWidth <= 767;
 const grp = t => "dpkboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(t) ? 0 : HEAL_CARDS.includes(t) ? 1 : 2;
 const frag = document.createDocumentFragment();

 handArr.forEach((c, i) => {
  const e = cardEl(c, 0);
  const hexed0 = isColosseumHex(c, hp0);
  e._valHtml = String(cardLabel(c, hp0));
  e._hexFlag = hexed0 ? 1 : 0;
  e._astFlag = (CUR_ARENA && CUR_ARENA.id === "astral" && c.r === ASTRAL_RARITY) ? 1 : 0;
  e._fgFlag = (hasForge && (hexed0 || (DMG_CARDS_ALL.includes(c.t) && c.t !== "f"))) ? 1 : 0;
  e._dbFlag = (hasDragon && !hexed0 && HEAL_CARDS.includes(c.t) && c.t !== "ф") ? 1 : 0;
  e._twNerfFlag = (c.twNerf && c.twNerf < 1) ? 1 : 0;
  e._twVal = c.twLock > 0 ? c.twLock : 0;
  e._pzVal = c.pz > 0 ? c.pz : 0;
  e._frzFlag = (isFrozen && isSp(c.t)) ? 1 : 0;
  const condLbl0 = getCardCondState(c, P[0], duelFoe, hexed0);
  e._condLbl = condLbl0;
  if (condLbl0) {
   e.classList.add("cond-ready");
   e.insertAdjacentHTML("beforeend", `<span class="cond-tag">${condLbl0}</span>`);
  }
  if (i && grp(c.t) !== grp(handArr[i - 1].t)) e.classList.add("gap");
  e.style.zIndex = String(i + 1);
  if (isFrozen && isSp(c.t)) { e.classList.add("frz"); e.insertAdjacentHTML("beforeend", `<u class="frzov">${UI_IC.snow}</u>`); }
  e.onpointerenter = () => { if (!isMobile()) { previewCard(c); snd("cardHover"); } };
  let lp = 0, tm = 0, sx = 0, sy = 0;
  e.oncontextmenu = ev => ev.preventDefault();
  e.onpointerdown = ev => { lp = 0; sx = ev.clientX; sy = ev.clientY; if (res && !isMobile()) snd("cardPickup"); tm = setTimeout(() => { lp = 1; showTip(c, e); }, 420); };
  e.onpointermove = ev => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) { clearTimeout(tm); hideTip(); } };
  e.onpointerup = e.onpointercancel = e.onpointerleave = () => { clearTimeout(tm); hideTip(); if (!isMobile()) clearGhosts(); };
  e.onclick = ev => {
   ev.stopPropagation();
   if (lp) { lp = 0; return; }
   if (REFORGE_MODE && res) {
    if (c.pz > 0 || c.twLock > 0 || isSp(c.t)) { shake(e); pop(0, "НЕ МОЖНА ПЕРЕКУВАТИ", "#fb923c"); snd("stun"); return; }
    executeReforge(0, i);
    return;
   }
   if (c.pz > 0) { shake(e); pop(0, "СКАМ'ЯНІННЯ", "#94a3b8"); snd("stun"); return; }
   if (c.twLock > 0 && P[0].hand.some(x => !(x.pz > 0) && !(x.twLock > 0) && (!(P[0].frost || P[0].specFreeze > 0) || !isSp(x.t)))) {
    shake(e); pop(0, "ПІСОК ЧАСУ", "#38bdf8"); snd("stun"); return;
   }
   if (res && (P[0].frost || P[0].specFreeze > 0) && isSp(c.t) && P[0].hand.some(x => !isSp(x.t) && !(x.pz > 0) && !(x.twLock > 0))) { shake(e); pop(0, "ЗАМОРОЖЕНО", "#7dd3fc"); snd("shatter"); return; }

   if (isMobile() && res) {
    if (_pickedCardIdx !== i) {
     Array.from(h.children).forEach(el => el.classList.remove("picked-card"));
     _pickedCardIdx = i;
     e.classList.add("picked-card");
     previewCard(c);
     snd("cardPickup");
     return;
    }
   }

   _pickedCardIdx = -1;
   clearGhosts();
   if (res) {
    const r = res;
    res = null;
    h.className = "off";
    r(i);
   }
  };
  frag.appendChild(e);
 });
 h.appendChild(frag);

 if (!h.dataset.outsideClear) {
  h.dataset.outsideClear = "1";
  document.addEventListener("click", ev => {
   if (_pickedCardIdx !== -1 && !ev.target.closest("#hand .card")) {
    _pickedCardIdx = -1;
    Array.from(h.children).forEach(el => el.classList.remove("picked-card"));
    clearGhosts();
   }
  });
 }

 layoutWheel(h);
}

function bot(p, seen) {
 if (CUR_ARENA && CUR_ARENA.id === "forge" && (P[p].reforgeLeft || 0) > 0) {
  const candidates = P[p].hand.map((c, idx) => ({ c, idx })).filter(x => !x.c.pz && !isSp(x.c.t));
  if (candidates.length) {
   candidates.sort((a, b) => a.c.r - b.c.r);
   if (candidates[0].c.r <= 2 || Math.random() < 0.45) {
    executeReforge(p, candidates[0].idx);
   }
  }
 }
 const h = P[p].hand;
 let ix = h.map((_, i) => i).filter(i => !(h[i].pz > 0) && !(h[i].twLock > 0));
 if (!ix.length) { // аварійний випадок: усі карти заблоковані — розблоковуємо одну
 let bi = 0, bp = Infinity;
 h.forEach((c, i) => { const w = (c.pz || 0) + (c.twLock || 0); if (w < bp) { bp = w; bi = i; } });
 h[bi].pz = 0; h[bi].twLock = 0;
 ix = [bi];
 }
 // заморожений бот не може викласти спецкарту
 if (P[p].frost || P[p].specFreeze > 0) { const nz = ix.filter(i => !isSp(h[i].t)); if (nz.length) ix = nz; }
 // Глава I «Шляху Арен» — максимально простий і доброзичливий ШІ для комфортного старту новачків
 if (CAMPAIGN && CAMPAIGN.chapter === 1 && p !== 0) {
   const simpleAtk = ix.filter(i => !HEAL_CARDS.includes(h[i].t) && !isSp(h[i].t));
   const simpleHl = ix.filter(i => HEAL_CARDS.includes(h[i].t));
   // Прощає помилки: часто грає просту випадкову карту без оптимальних комбо
   if (simpleHl.length && P[p].hp <= 22 && Math.random() < 0.45) {
     return simpleHl[rnd(simpleHl.length)];
   }
   if (simpleAtk.length && Math.random() < 0.72) {
     // Переважно бере слабшу або випадкову базову карту атаки
     const sortedWeak = [...simpleAtk].sort((a, b) => (h[a].r || 0) - (h[b].r || 0));
     const pool = sortedWeak.slice(0, Math.max(2, Math.ceil(sortedWeak.length * 0.7)));
     return pool[rnd(pool.length)];
   }
   return ix[rnd(ix.length)];
 }
  // Глава III «Болото Гідри» — тактичний ШІ статусних ефектів: накладає Отруту/Підпал/Слабкість та детонує Кров'ю Горгони
  if (CAMPAIGN && CAMPAIGN.chapter === 3 && p !== 0) {
    const c3Foe = P[0];
    const c3Dot = ix.filter(i => "pPμЦafGЄ".includes(h[i].t));
    const c3Debuff = ix.filter(i => "y8ιlEЮqzAЛΘ".includes(h[i].t));
    const c3Def = ix.filter(i => "smiΛΞ".includes(h[i].t));
    const c3Hl = ix.filter(i => HEAL_CARDS.includes(h[i].t));
    const foeHasDot = c3Foe && (c3Foe.fx || []).some(f => f.t === "p" || f.t === "bld" || f.t === "b");
    if (foeHasDot) {
      const detIdx = ix.find(i => h[i].t === "Й");
      if (detIdx !== undefined && Math.random() < 0.8) return detIdx;
    }
    if (c3Def.length && (seen === "d" || seen === "x") && Math.random() < 0.65) {
      return c3Def[rnd(c3Def.length)];
    }
    if (c3Dot.length && Math.random() < 0.72) {
      return c3Dot[rnd(c3Dot.length)];
    }
    if (c3Debuff.length && Math.random() < 0.58) {
      return c3Debuff[rnd(c3Debuff.length)];
    }
    if (c3Hl.length && P[p].hp <= Math.round((P[p].maxHp || 80) * 0.58) && Math.random() < 0.68) {
      return c3Hl[rnd(c3Hl.length)];
    }
  }
  // Глава II «Піки Гіпербореї» — тактичний ШІ складності 4/10: комбінує Крижаний щит / захисні спецкарти з DoT, дебафами та вичікує добивання
  if (CAMPAIGN && CAMPAIGN.chapter === 2 && p !== 0) {
    const c2Foe = P[0];
    const c2Atk = ix.filter(i => !HEAL_CARDS.includes(h[i].t) && !isSp(h[i].t));
    const c2Hl = ix.filter(i => HEAL_CARDS.includes(h[i].t));
    const c2DefSpec = ix.filter(i => "ismΛΞ".includes(h[i].t));
    const c2Dot = ix.filter(i => "ЦPp".includes(h[i].t));
    const c2ShieldHeal = ix.filter(i => "гTи".includes(h[i].t));
    const foeHasShield = c2Foe && ((c2Foe.relicShield || 0) + (c2Foe.tempShield || 0) > 0 || c2Foe.shellDef > 0 || c2Foe.stoneSkinRounds > 0);

    // 1. Грамотно добиває, якщо в гравця низьке HP
    if (c2Foe && c2Foe.hp <= 34 && c2Atk.length) {
      const sortedBurst = [...c2Atk].sort((a, b) => {
        const va = val(h[a], P[p].hp) + (h[a].t === "θ" && c2Foe.hp <= 40 ? 8 : 0);
        const vb = val(h[b], P[p].hp) + (h[b].t === "θ" && c2Foe.hp <= 40 ? 8 : 0);
        return vb - va;
      });
      if (val(h[sortedBurst[0]], P[p].hp) >= c2Foe.hp - 4 || Math.random() < 0.78) {
        return sortedBurst[0];
      }
    }
    // 2. Елітні вороги та боси прикриваються Крижаним Щитом / Егідою / Ниттю Аріадни / Тінню Гермеса проти атаки гравця
    if (c2DefSpec.length && (seen === "d" || seen === "x") && Math.random() < 0.72) {
      return c2DefSpec[rnd(c2DefSpec.length)];
    }
    // 3. Якщо у гравця є активний щит або баф — пробиваємо Іскрою Гефеста, Пробійником чи Хвилею Посейдона
    if (foeHasShield) {
      const antiSh = ix.filter(i => h[i].t === "Ж" || h[i].t === "Z" || h[i].t === "Ш");
      if (antiSh.length && Math.random() < 0.72) return antiSh[rnd(antiSh.length)];
    }
    // 4. Комбінація щитів та періодичної шкоди (отрута / кровотеча + детонація Кров'ю Горгони)
    const foeHasDot = c2Foe && (c2Foe.fx || []).some(f => f.t === "bld" || f.t === "p");
    if (foeHasDot) {
      const gorgIdx = ix.find(i => h[i].t === "Й");
      if (gorgIdx !== undefined && Math.random() < 0.78) return gorgIdx;
    }
    if (c2Dot.length && !foeHasDot && Math.random() < 0.62) {
      return c2Dot[rnd(c2Dot.length)];
    }
    if (c2ShieldHeal.length && (P[p].hp <= Math.round((P[p].maxHp || 80) * 0.68) || seen === "d") && Math.random() < 0.56) {
      return c2ShieldHeal[rnd(c2ShieldHeal.length)];
    }
    // 5. Лікування при падінні HP (враховуючи, що Вічні мерзлоти ріжуть хіл на 25%)
    if (c2Hl.length && P[p].hp <= Math.round((P[p].maxHp || 80) * 0.44) && Math.random() < 0.66) {
      return c2Hl[rnd(c2Hl.length)];
    }
    // 6. Сильні атаки контролю (Спис Афіни, Крижана голка, Вихор Скілли) або стабільний темповий удар
    if (c2Atk.length) {
      const sortedAtk = [...c2Atk].sort((a, b) => val(h[b], P[p].hp) - val(h[a], P[p].hp));
      const topPool = sortedAtk.slice(0, Math.min(3, sortedAtk.length));
      return topPool[rnd(topPool.length)];
    }
    return ix[rnd(ix.length)];
  }
 const f = types => ix.filter(i => types.includes(h[i].t));
 const colHex = !!(CUR_ARENA && CUR_ARENA.id === "colosseum" && P[p].hp > 60);
 const hl = colHex ? [] : f(HEAL_CARDS), df = f("smiΛΞ"), at = f("dpfvzxuwkboaqyjlcDACSPWGLENIJMOQRUVXYZ790αβγδεζηθικλμνξωΣΘΨΠΥБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ").concat(colHex ? f(HEAL_CARDS) : []);
 const foeIdx = CU.a === p ? CU.d : CU.a;
 const foeP = (foeIdx >= 0 && P[foeIdx]) ? P[foeIdx] : null;
 const isBurning = (P[p].fx || []).some(x => x.t === "b");
 const hasRegenNow = (P[p].fx || []).some(x => x.t === "g");
 const hasShieldNow = ((P[p].relicShield || 0) + (P[p].tempShield || 0) > 0) || (P[p].shellDef || 0) > 0 || (P[p].iceArmor || 0) > 0;
 const botHealScore = idx => {
  const c = h[idx];
  let s = val(c, P[p].hp) * astralResMult(c);
  if (c.t === "τ" && !P[p].healedInMatch) s += 6;
  if (c.t === "υ" && foeP && P[p].hp < foeP.hp) s += 7;
  if (c.t === "φ" && foeP && foeP.lastHeal > 0) s += Math.min(10, Math.round(foeP.lastHeal * 0.25));
  if (c.t === "χ") s += isBurning ? -4 : 11;
  if (c.t === "ψ" && P[p].hp <= 45 && hasAnyDebuff(P[p])) s += 14;
  if (c.t === "Γ" && P[p].attackedThisRound) s += 8;
  if (c.t === "Δ") s += 8;
  if (c.t === "Φ") s += isBurning ? 18 : 2;
  if (c.t === "Ω") s += 26;
  if (c.t === "б" && (P[p].lastRoundDmgTaken || 0) > 0) s += 6;
  if (c.t === "г") s += 5;
  if (c.t === "д" && !hasRegenNow) s += 6;
  if (c.t === "ж") s += (P[p].healsPlayedCount || 0) * 2;
  if (c.t === "з" && hasAnyDebuff(P[p])) s += 12;
  if (c.t === "и") s += hasShieldNow ? 16 : 7;
  if (c.t === "й") s += (seen === "h" || seen === "q" || !seen) ? 9 : 2;
  if (c.t === "л" && P[p].hp < 35) s += 18;
  if (c.t === "м" && h.some(x => !isSp(x.t) && (x.r === 0 || x.r === 1))) s += 10;
  if (c.t === "п") s += 12;
  if (c.t === "ф" && hl.length >= 2) s += 14;
  if (c.t === "ц" && at.length > 0) s += 12;
  if (c.t === "ч") s += 24;
  if (c.t === "ш") s += 16 + (hasAnyDebuff(P[p]) ? 24 : 0);
  if (c.t === "щ") s += 16 + (hl.length >= 2 ? 14 : 4);
  return s;
 };

 const xIdx = ix.find(i => h[i].t === "x");
 if (xIdx !== undefined && foeP && foeP.hp <= 30) return xIdx;
 const cerbIdx = ix.find(i => h[i].t === "Χ");
 if (cerbIdx !== undefined && foeP && (foeP.relicShield > 0 || foeP.shellDef > 0 || foeP.thorn > 0 || foeP.iceArmor > 0 || foeP.hermesShadow > 0 || seen === "x") && Math.random() < 0.85) return cerbIdx;
 const uIdx = ix.find(i => h[i].t === "u");
 if (uIdx !== undefined && P[p].hp <= 55) return uIdx;
 const fIdx = ix.find(i => h[i].t === "f");
 if (fIdx !== undefined && !P[p].forgeBuff && at.some(i => i !== fIdx) && Math.random() < 0.62) return fIdx;
 const jIdx = ix.find(i => h[i].t === "j");
 if (jIdx !== undefined && seen && Math.random() < 0.75) return jIdx;
 const cIdx = ix.find(i => h[i].t === "c");
 if (cIdx !== undefined && (seen === "d" || seen === "x") && Math.random() < 0.65) return cIdx;

 const eIdx = ix.find(i => h[i].t === "e");
 if (eIdx !== undefined && Math.random() < 0.5) return eIdx;
 const nIdx = ix.find(i => h[i].t === "n");
 if (!colHex && nIdx !== undefined && (P[p].hp <= 60 || hasAnyDebuff(P[p]))) return nIdx;
 const salIdx = !colHex ? ix.find(i => h[i].t === "Φ") : undefined;
 if (salIdx !== undefined && isBurning && P[p].hp <= 80 && Math.random() < 0.85) return salIdx;
 const persIdx = !colHex ? ix.find(i => h[i].t === "ψ") : undefined;
 if (persIdx !== undefined && P[p].hp <= 45 && hasAnyDebuff(P[p]) && Math.random() < 0.8) return persIdx;
 const treeIdx = !colHex ? ix.find(i => h[i].t === "Ω") : undefined;
 if (treeIdx !== undefined && P[p].hp <= 52 && Math.random() < 0.85) return treeIdx;
 const philIdx = !colHex ? ix.find(i => h[i].t === "ш") : undefined;
 if (philIdx !== undefined && (hasAnyDebuff(P[p]) || P[p].hp <= 62) && Math.random() < 0.88) return philIdx;
 const valkIdx = !colHex ? ix.find(i => h[i].t === "л") : undefined;
 if (valkIdx !== undefined && P[p].hp < 35 && Math.random() < 0.88) return valkIdx;
 const scarIdx = !colHex ? ix.find(i => h[i].t === "и") : undefined;
 if (scarIdx !== undefined && hasShieldNow && P[p].hp <= 82 && Math.random() < 0.78) return scarIdx;
 const idunnIdx = !colHex ? ix.find(i => h[i].t === "ч") : undefined;
 if (idunnIdx !== undefined && P[p].hp <= 74 && Math.random() < 0.84) return idunnIdx;
 const youthIdx = !colHex ? ix.find(i => h[i].t === "щ") : undefined;
 if (youthIdx !== undefined && (hl.length >= 2 || P[p].hp <= 65) && Math.random() < 0.8) return youthIdx;
 const wIdx = ix.find(i => h[i].t === "w");
 if (wIdx !== undefined && Math.random() < 0.45) return wIdx;
 const narIdx = ix.find(i => h[i].t === "Σ");
 if (narIdx !== undefined && ((foeP && foeP.lastRoundAction && foeP.lastRoundAction.val >= 16) || P[p].hp <= 65) && Math.random() < 0.82) return narIdx;
 const krIdx = ix.find(i => h[i].t === "Θ");
 if (krIdx !== undefined && foeP && ((foeP.fx || []).some(x => x.t === "p" || x.t === "b" || x.t === "bld") || (foeP.hand || []).length >= 3) && Math.random() < 0.72) return krIdx;
 const arIdx = ix.find(i => h[i].t === "Λ");
 if (arIdx !== undefined && (hasAnyDebuff(P[p]) || seen === "d") && Math.random() < 0.82) return arIdx;
 const herIdx = ix.find(i => h[i].t === "Ξ");
 if (herIdx !== undefined && (P[p].hp <= 55 || seen === "d" || seen === "x") && Math.random() < 0.8) return herIdx;
 const sirIdx = ix.find(i => h[i].t === "Υ");
 if (sirIdx !== undefined && foeP && ((foeP.hand || []).some(x => HEAL_CARDS.includes(x.t) || "smiΛΞ".includes(x.t)) || foeP.hp <= 32) && Math.random() < 0.78) return sirIdx;
 const hadIdx = ix.find(i => h[i].t === "Ψ");
 if (hadIdx !== undefined && P[p].hp > 18 && P[p].hp <= 52 && Math.random() < 0.8) return hadIdx;
 const fwIdx = ix.find(i => h[i].t === "Π");
 if (fwIdx !== undefined && h.length >= 3 && Math.random() < 0.52) return fwIdx;

 if (df.length && (seen === "d" || seen === "x") && Math.random() < 0.75) return df[0];
 if (hl.length && P[p].hp <= 58 && Math.random() < 0.72) {
 hl.sort((a, b) => botHealScore(b) - botHealScore(a));
 return hl[0];
 }
 const pool = at.concat(df).filter(i => h[i].t !== "u" || P[p].hp <= 75);
 if (!pool.length) return hl[0] !== undefined ? hl[0] : ix[0];
 pool.sort((a, b) => (val(h[b], P[p].hp) * astralResMult(h[b])) - (val(h[a], P[p].hp) * astralResMult(h[a])));
 return pool[Math.random() < 0.65 ? 0 : rnd(pool.length)];
}

// ІСТОРІЯ ХОДІВ: останні 18 подій, з перемикачем у HUD
const LOGH = [];
let _logOpen = false;
function setRoundCounter(num) {
 const rp = $("round-pill");
 if (!rp) return;
 if (!num || num < 1) {
  rp.className = "";
  rp.innerHTML = "";
  return;
 }
 const changed = rp.dataset.rn !== String(num);
 rp.dataset.rn = String(num);
 rp.innerHTML = `${UI_IC.hourglass}<span>Раунд <b>${num}</b></span>`;
 rp.classList.add("show");
 if (changed) {
  rp.classList.remove("bump");
  void rp.offsetWidth;
  rp.classList.add("bump");
 }
}
function toggleBattleLog(forceState) {
 const L = $("log");
 const btn = $("btn-log-toggle");
 if (!L) return;
 _logOpen = typeof forceState === "boolean" ? forceState : !L.classList.contains("open");
 L.classList.toggle("open", _logOpen);
 if (btn) {
  btn.classList.toggle("act", _logOpen);
  if (_logOpen) btn.classList.remove("has-new");
  btn.setAttribute("aria-expanded", _logOpen ? "true" : "false");
 }
 if (_logOpen) {
  renderLog();
 }
}
function pushLog(t) {
 if (!t || LOGH[LOGH.length - 1] === t) return;
 LOGH.push(t);
 if (LOGH.length > 18) LOGH.shift();
 renderLog();
 const btn = $("btn-log-toggle");
 if (btn && !_logOpen && document.body.classList.contains("in-active-match")) {
  btn.classList.add("has-new");
 }
}
function renderLog() {
 const L = $("log");
 if (!L) return;
 L.innerHTML = "";
 const head = document.createElement("div");
 head.className = "log-head";
 head.innerHTML = `<span>${UI_IC.scroll} ЖУРНАЛ БОЮ</span><button type="button" class="log-close" title="Сховати (L)">${UI_IC.close}</button>`;
 const closeBtn = head.querySelector(".log-close");
 if (closeBtn) closeBtn.onclick = (ev) => { ev.stopPropagation(); toggleBattleLog(false); };
 L.appendChild(head);
 const body = document.createElement("div");
 body.className = "log-body";
 if (!LOGH.length) {
  const empty = document.createElement("div");
  empty.className = "logl log-empty";
  empty.textContent = "Події бою з’являться тут після першого обміну...";
  body.appendChild(empty);
 } else {
  LOGH.forEach(t => {
   const d = document.createElement("div");
   d.className = "logl";
   d.textContent = t;
   body.appendChild(d);
  });
 }
 L.appendChild(body);
 body.scrollTop = body.scrollHeight;
}

// ТАЙМЕР ХОДУ: якщо гравець не обрав карту, вона обирається автоматично
const TURN_LIMIT = 25; // секунд на хід
let TMR = null, TMR_LEFT = 0;
function clearTurnTimer() {
 if (TMR) {
   if (window.MatchCleanup) MatchCleanup.clearInterval(TMR);
   else clearInterval(TMR);
 }
 TMR = null;
 const el = document.getElementById("tmr");
 if (el) el.remove();
}
function startTurnTimer(seen) {
 clearTurnTimer();
 TMR_LEFT = TURN_LIMIT;
 const el = document.createElement("span");
 el.id = "tmr"; el.className = "tmr";
 el.innerHTML = `${UI_IC.timer} <span class="tmr-sec">${TMR_LEFT}</span>с`;
 const secNode = el.querySelector(".tmr-sec");
 $("banner").appendChild(el);
 const tickTurn = () => {
  if (isPaused) return;
  TMR_LEFT--;
  if (secNode) secNode.textContent = String(Math.max(TMR_LEFT, 0));
  el.classList.toggle("warn", TMR_LEFT <= 5);
  if (TMR_LEFT <= 0) {
   clearTurnTimer();
   pushLog("Час вийшов — карту обрано автоматично");
   if (res) res(bot(0, seen));
  }
 };
 TMR = window.MatchCleanup ? MatchCleanup.setInterval(tickTurn, 1000) : setInterval(tickTurn, 1000);
}

function pick(p, seen) {
 if ((P[p].tourIdx ?? p) !== 0) { updateReforgeUI(); return sl(550).then(() => bot(p, seen)); }
 pushLog(seen
 ? `Суперник поклав: ${seen === "q" ? "невідому карту (Таємний ліс)" : seen === "d" ? "карту шкоди" : seen === "h" ? "карту здоров’я" : "спецкарту"}. Твоя відповідь!`
 : "Твоя атака (1-й хід у дуелі) — обери карту!");
 $("hand").className = "";
 if (P[0].frost) pushLog("Ти заморожений: спецкарти заблоковані, а шкода діє на 50%!");
 else if (P[0].specFreeze > 0) pushLog("Крижаний Щит: твої спецкарти заморожені на цей хід!");
 return new Promise(r => {
 res = v => { clearTurnTimer(); updateReforgeUI(); r(v); };
 updateReforgeUI();
 startTurnTimer(seen);
 });
}

async function pickLabyrinthCard(p, myGame) {
 P[p].labyrinth = 0;
 const h = P[p].hand;
 let ix = h.map((_, idx) => idx).filter(idx => !(h[idx].pz > 0) && !(h[idx].twLock > 0));
 if (!ix.length) {
  h[0].pz = 0; h[0].twLock = 0;
  ix = [0];
 }
 if (P[p].frost || P[p].specFreeze > 0) {
  const nz = ix.filter(idx => !isSp(h[idx].t));
  if (nz.length) ix = nz;
 }
 let rPos = 0;
 if (ix.length > 1) {
  if (window.NET && NET.active && window.DCARD_NET) {
   const seat = P[p].netSeat ?? p;
   const v = await DCARD_NET.syncRngInt(`t${turn}_lab_${seat}`, ix.length, myGame);
   if (myGame !== gameId) return 0;
   rPos = Math.max(0, Math.min(ix.length - 1, Number.isFinite(v) ? v : 0));
  } else {
   rPos = rnd(ix.length);
  }
 }
 const chosenIdx = ix[rPos];
 const isMe = (P[p].tourIdx ?? p) === 0;
 pop(p, "ЛАБІРИНТ: ХІД НАОСЛІП!", "#fbbf24");
 pushLog(`${P[p].name} блукає в Лабіринті Дедала — карта обирається наосліп!`);
 upd();
 if (isMe) {
  const handEl = $("hand");
  if (handEl) {
   handEl.className = "labyrinth-blind";
   Array.from(handEl.children).forEach(cardDom => {
    if (!cardDom.querySelector(".lab-ov")) {
     cardDom.insertAdjacentHTML("beforeend", `<div class="lab-ov">${SVG_IC["Л"]}<span>ЛАБІРИНТ</span></div>`);
    }
   });
   snd("swap");
   await sl(620);
   if (myGame !== gameId) return chosenIdx;
   const pickedDom = handEl.children[chosenIdx];
   if (pickedDom) pickedDom.classList.add("lab-picked");
   snd("wheelTick");
   await sl(420);
   handEl.className = "off";
  }
 } else {
  await sl(560);
 }
 return chosenIdx;
}


async function fight(a, d, pl) {
 const myGame = gameId;
 const isOnline = () => !!(window.NET && NET.active && window.DCARD_NET);
 const syncRng = async (actIdx, tag, maxVal) => {
  if (maxVal <= 1) return 0;
  if (!isOnline()) return rnd(maxVal);
  const seat = P[actIdx] ? (P[actIdx].netSeat ?? actIdx) : actIdx;
  const v = await DCARD_NET.syncRngInt(`t${turn}_${seat}_${tag}`, maxVal, myGame);
  return Math.max(0, Math.min(maxVal - 1, Number.isFinite(v) ? v : 0));
 };
 const ev = [];
 let stunned = { [a]: false, [d]: false };
 const shown = {};
 // «заморожені на початку бою»: їхній хід — це і є «наступний хід ворога»
 const fz = { [a]: !!P[a].frost, [d]: !!P[d].frost };
 const sfz = { [a]: (P[a].specFreeze || 0) > 0, [d]: (P[d].specFreeze || 0) > 0 };
 const tw = {
  [a]: (P[a].timeWarp || 0) > 0 || (P[a].hand || []).some(x => (x.twLock || 0) > 0),
  [d]: (P[d].timeWarp || 0) > 0 || (P[d].hand || []).some(x => (x.twLock || 0) > 0)
 };
 const ariadneMap = {
  [a]: !!(pl[a] && pl[a].t === "Λ" && !fz[a] && !sfz[a]),
  [d]: !!(pl[d] && pl[d].t === "Λ" && !fz[d] && !sfz[d])
 };
 const ariadneUsed = { [a]: false, [d]: false };
 const iceArmorUsed = { [a]: false, [d]: false };
 const hermesUsed = { [a]: false, [d]: false };
 const triggerReactiveUlt = async (defIdx, type) => {
  if (shown[defIdx]) return true;
  shown[defIdx] = true;
  await ultFx(type, { reactive: true, actorIdx: defIdx });
  return myGame === gameId;
 };
 const applyAriadneCut = async (defIdx, incomingDmg, logEv = false) => {
  if (!ariadneMap[defIdx] || incomingDmg <= 0) return { dmg: incomingDmg, abort: false };
  const ok = await triggerReactiveUlt(defIdx, "Λ");
  if (!ok) return { dmg: incomingDmg, abort: true };
  ariadneUsed[defIdx] = true;
  const cut = Math.round(incomingDmg * 0.65);
  const rem = Math.max(0, incomingDmg - cut);
  pop(defIdx, `НИТЬ −65% (−${cut})`, "#fde047");
  if (logEv) ev.push(`${P[defIdx].name}: Нить Аріадни зменшує шкоду на 65% (−${cut})`);
  return { dmg: rem, abort: false };
 };
 const hadTempShield = { [a]: (P[a].tempShield || 0) > 0, [d]: (P[d].tempShield || 0) > 0 };
 const thaw = p => {
  let handDirty = false;
  if (fz[p] && P[p].frost) { P[p].frost = 0; frostShatter(p); }
  if (sfz[p] && P[p].specFreeze > 0) { P[p].specFreeze = 0; frostShatter(p); handDirty = true; }
  if (tw[p]) {
   P[p].timeWarp = 0;
   (P[p].hand || []).forEach(x => { if (x.twLock > 0) { x.twLock = 0; handDirty = true; } });
  }
  if (handDirty && (P[p].tourIdx ?? p) === 0) renderHand();
 };

 const triggerSnowShieldFx = (defIdx) => {
  const bId = P[defIdx] && P[defIdx].bannerId;
  if ((bId === "glacial_bastion" || bId === "aegis_permafrost") && typeof snowDustBlockFx === "function") {
   snowDustBlockFx(defIdx, bId === "aegis_permafrost");
  }
 };

 // Поглинання плоского щита (спочатку тимчасовий щит Бинта легіонера, потім постійний relicShield)
 const consumeFlatShield = (defIdx, incomingDmg) => {
  if (incomingDmg <= 0) return 0;
  let rem = incomingDmg, absorbed = 0;
  if (P[defIdx].tempShield > 0 && rem > 0) {
   const tAbs = Math.min(P[defIdx].tempShield, rem);
   P[defIdx].tempShield -= tAbs; rem -= tAbs; absorbed += tAbs;
  }
  if (P[defIdx].relicShield > 0 && rem > 0) {
   const rAbs = Math.min(P[defIdx].relicShield, rem);
   P[defIdx].relicShield -= rAbs; rem -= rAbs; absorbed += rAbs;
  }
  if (absorbed > 0) {
   pop(defIdx, `ЩИТ −${absorbed}`, "#38bdf8");
   snd("shield");
   triggerSnowShieldFx(defIdx);
   ev.push(`${P[defIdx].name}: щит поглинає ${absorbed} шкоди`);
  }
  return rem;
 };

 // Кам'яна шкіра (Серце Голема): −5 до будь-якої вхідної атаки (мін. 0)
 const applyStoneSkin = (defIdx, incomingDmg) => {
  if (incomingDmg <= 0 || !(P[defIdx].stoneSkinRounds > 0)) return incomingDmg;
  const reduced = Math.min(incomingDmg, 5);
  pop(defIdx, `КАМ'ЯНА ШКІРА −${reduced}`, "#f97316");
  snd("shield");
  triggerSnowShieldFx(defIdx);
  if (typeof stoneSkinHitFx === "function") stoneSkinHitFx(defIdx);
  return Math.max(0, incomingDmg - reduced);
 };

 // Благословення Валькірії: +5 до наступної атаки
 const applyValkyrieBuff = (actIdx, baseDmg) => {
  if (baseDmg <= 0 || !(P[actIdx].valkyrieBuff > 0)) return baseDmg;
  const vb = P[actIdx].valkyrieBuff;
  P[actIdx].valkyrieBuff = 0;
  pop(actIdx, `ВАЛЬКІРІЯ +${vb}!`, "#c084fc");
  ev.push(`${P[actIdx].name}: Благословення Валькірії додає +${vb} до шкоди!`);
  return baseDmg + vb;
 };

 // Джерельна роса (з): скорочує тривалість усіх активних негативних ефектів на 1 коло (≤ 0 -> знімається)
 const shortenNegativeEffects = (targetIdx) => {
  const tp = P[targetIdx];
  if (!tp) return 0;
  let affected = 0, handDirty = false;
  (tp.fx || []).forEach(f => {
   if (f.t === "p" || f.t === "b" || f.t === "bld" || f.t === "sc") {
    f.left -= 1;
    affected++;
   }
  });
  tp.fx = (tp.fx || []).filter(f => !((f.t === "p" || f.t === "b" || f.t === "bld" || f.t === "sc") && f.left <= 0));
  (tp.hand || []).forEach(x => {
   if (x.pz > 0) { x.pz = Math.max(0, x.pz - 1); affected++; handDirty = true; }
   if (x.twLock > 0) { x.twLock = 0; affected++; handDirty = true; }
  });
  if (tp.frost) { tp.frost = 0; fz[targetIdx] = false; frostShatter(targetIdx); affected++; }
  if (tp.specFreeze > 0) { tp.specFreeze = 0; sfz[targetIdx] = false; affected++; handDirty = true; }
  if (tp.timeWarp > 0) { tp.timeWarp = 0; tw[targetIdx] = false; affected++; }
  if (tp.weak) { tp.weak = false; affected++; }
  if (tp.atkDebuff > 0) { tp.atkDebuff = 0; affected++; }
  if (tp.slow > 0) { tp.slow = 0; affected++; }
  if (tp.disorient > 0) { tp.disorient = 0; tp.dsAge = 0; affected++; }
  if (tp.boreasCut > 0) { tp.boreasCut = 0; affected++; }
  if (tp.labyrinth > 0) { tp.labyrinth = 0; affected++; }
  if (handDirty && (tp.tourIdx ?? targetIdx) === 0) renderHand();
  return affected;
 };

 // Баф Гефеста «Розжарена зброя»: +25% до наступної карти шкоди
 const applyForge = (actIdx, baseDmg, cardType) => {
  if (baseDmg <= 0 || cardType === "f" || !(P[actIdx].forgeBuff > 0)) return baseDmg;
  P[actIdx].forgeBuff = 0;
  const boosted = Math.ceil(baseDmg * 1.25);
  pop(actIdx, `КУЗНЯ +25%! (${boosted})`, "#fb923c");
  burst(actIdx, "#f97316");
  ev.push(`${P[actIdx].name}: «Розжарена зброя» підсилює удар на +25% (${baseDmg} → ${boosted})!`);
  if ((P[actIdx].tourIdx ?? actIdx) === 0) renderHand();
  return boosted;
 };

 // Тінь Гермеса (Ξ): 65% ухилення + контратака 20, або 35% провал -> +15 HP якщо вижив
 const tryHermesDodge = async (actIdx, defIdx) => {
  const hasBuff = (P[defIdx].hermesShadow || 0) > 0;
  const fromCard = !hasBuff && !!(pl[defIdx] && pl[defIdx].t === "Ξ" && !fz[defIdx] && !sfz[defIdx] && !hermesUsed[defIdx]);
  if (!hasBuff && !fromCard) return "none";
  if (fromCard) {
   const ok = await triggerReactiveUlt(defIdx, "Ξ");
   if (!ok) return "abort";
   hermesUsed[defIdx] = true;
  } else {
   P[defIdx].hermesShadow = 0;
  }
  const roll = await syncRng(defIdx, "hermes_dodge", 100);
  if (myGame !== gameId) return "abort";
  if (roll < 65) {
   const counterDmg = dmgAmt(20);
   await hermesDodgeCounterFx(defIdx, actIdx, () => {
    const sIdxD = P[defIdx].globalTourIdx ?? P[defIdx].tourIdx ?? defIdx;
    if (STAT[sIdxD]) { STAT[sIdxD].dmg += counterDmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, counterDmg); }
    if ((P[defIdx].tourIdx ?? defIdx) === 0 && counterDmg > PROFILE.bestHit) { PROFILE.bestHit = counterDmg; saveProfile(); }
    P[actIdx].hp -= counterDmg;
    hit(actIdx, counterDmg);
   });
   ev.push(`${P[defIdx].name}: Тінь Гермеса — примарне ухилення (65%)! Атака промахується, контратака −${counterDmg} HP по ${P[actIdx].name}!`);
   if (P[actIdx].hp <= 0) resolveDeathOrSave(actIdx, ev);
   upd();
   return "dodged";
  }
  pop(defIdx, "ТІНЬ НЕ СПРАЦЮВАЛА", "#94a3b8");
  ev.push(`${P[defIdx].name}: Тінь Гермеса не ухилилась — після удару спрацює втішне зцілення (+15 HP, якщо виживе).`);
  return "consolation";
 };

 const applyHermesConsolation = async (defIdx) => {
  if (!P[defIdx] || !P[defIdx].alive || P[defIdx].hp <= 0) return;
  const ch = healAmt(15);
  await hermesConsolationHealFx(defIdx);
  if (P[defIdx].revHeal > 0) {
   P[defIdx].revHeal = 0;
   await reverseHealImpact(defIdx, ch);
   ev.push(`${P[defIdx].name}: Прокляття Ереба обертає втішне зцілення Гермеса на −${ch} HP!`);
  } else if (P[defIdx].noHeal > 0) {
   P[defIdx].noHeal = 0; P[defIdx].nhAge = 0;
   pop(defIdx, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); snd("shatter");
  } else {
   P[defIdx].hp = Math.min(P[defIdx].maxHp || 100, P[defIdx].hp + ch);
   recordHeal(defIdx, ch, false);
   pop(defIdx, `+${ch} HP (ТІНЬ)`, "#34d399");
   ev.push(`${P[defIdx].name}: Тінь Гермеса відновлює +${ch} HP після отриманого удару!`);
  }
  upd();
 };

 // Крижаний панцир (i): поглинає 60% шкоди й повертає її кригою нападнику (без циклів)
 const consumeIceArmor = async (defIdx, incomingDmg) => {
  if (incomingDmg <= 0) return { taken: incomingDmg, reflected: 0, abort: false };
  const hasBuff = (P[defIdx].iceArmor || 0) > 0;
  const fromCard = !hasBuff && !!(pl[defIdx] && pl[defIdx].t === "i" && !fz[defIdx] && !sfz[defIdx] && !iceArmorUsed[defIdx]);
  if (!hasBuff && !fromCard) return { taken: incomingDmg, reflected: 0, abort: false };
  if (fromCard) {
   const ok = await triggerReactiveUlt(defIdx, "i");
   if (!ok) return { taken: incomingDmg, reflected: 0, abort: true };
   iceArmorUsed[defIdx] = true;
  } else {
   P[defIdx].iceArmor = 0;
  }
  const reflected = Math.round(incomingDmg * 0.6);
  const taken = Math.max(0, incomingDmg - reflected);
  pop(defIdx, `ПАНЦИР −60% (⇄${reflected})`, "#7dd3fc");
  return { taken, reflected, abort: false };
 };

 const triggerIceReflect = async (actIdx, defIdx, reflected) => {
  if (reflected <= 0 || !P[actIdx] || !P[actIdx].alive) return;
  await iceReflectFx(defIdx, actIdx, reflected);
  P[actIdx].hp -= reflected;
  hit(actIdx, reflected);
  pop(actIdx, `−${reflected} КРИГА!`, "#38bdf8");
  ev.push(`${P[defIdx].name}: Крижаний панцир відбиває 60% шкоди (−${reflected} HP кригою) у ${P[actIdx].name}!`);
  if (P[actIdx].hp <= 0) resolveDeathOrSave(actIdx, ev);
  upd();
 };

 // Викривлення часу (Θ): блокує найсильнішу карту шкоди на 1 хід, −25% до кінця матчу, +1 раунд дебафам
 const applyTimeWarp = (targetIdx, logPrefix) => {
  const tp = P[targetIdx];
  if (!tp || !tp.alive) return;
  tp.timeWarp = 1;
  let lockedName = "";
  const dmgHand = (tp.hand || []).filter(x => isDamageCardType(x.t));
  if (dmgHand.length > 0) {
   dmgHand.sort((u, v) => val(v, tp.hp) - val(u, tp.hp));
   const strongest = dmgHand[0];
   strongest.twNerf = (strongest.twNerf || 1) * 0.75;
   const playableCount = (tp.hand || []).filter(x => !(x.pz > 0) && !(x.twLock > 0)).length;
   if (playableCount >= 2) strongest.twLock = 1;
   lockedName = cardName(strongest);
   if ((tp.tourIdx ?? targetIdx) === 0) renderHand();
  }
  let extCount = 0;
  (tp.fx || []).forEach(f => {
   if ((f.t === "p" || f.t === "b" || f.t === "bld" || f.t === "sc") && f.left > 0 && f.left < 900) {
    f.left += 1;
    extCount++;
   }
  });
  (tp.hand || []).forEach(x => {
   if (x.pz > 0) { x.pz += 1; extCount++; }
  });
  pop(targetIdx, "ВИКРИВЛЕННЯ ЧАСУ!", "#38bdf8");
  if (lockedName) pop(targetIdx, `−25%: ${lockedName}`, "#7dd3fc");
  const parts = [];
  if (lockedName) parts.push(`«${lockedName}» заблоковано на 1 хід і ослаблено на −25% до кінця матчу`);
  if (extCount > 0) parts.push(`негативні ефекти подовжено на +1 раунд`);
  ev.push(`${logPrefix}${parts.length ? ": " + parts.join("; ") : ""}!`);
 };

 let steps = [{ act: a, def: d }, { act: d, def: a }];
 if (CU.tar) {
 // Смола Аїда спрацювала на хід атакуючого `a`: він захищається другим, а `d` атакує його першим!
 // (Важливо: якщо смола висить на захиснику `d`, вона НЕ зникає, бо `d` зараз не атакує, і збережеться до його власного ходу!)
 P[a].slow = 0;
 steps = [{ act: d, def: a }, { act: a, def: d }];
 pop(a, "ВТРАТА АТАКИ!", "#c084fc");
 pop(d, "КОНТРАТАКА ПЕРШИМ!", "#fde047");
 snd("swap");
 ev.push(`${P[a].name} скутий Смолою Аїда — замість атаки він захищається від ${P[d].name}!`);
 upd();
 }

 for (const { act, def } of steps) {
 if (P[act].hp <= 0 || !P[act].alive) break;
 // Бинт легіонера: тимчасовий щит минулого ходу зникає на початку нового ходу гравця
 if (hadTempShield[act]) {
  hadTempShield[act] = false;
  if (P[act].tempShield > 0) {
   P[act].tempShield = 0;
   upd();
  }
 }

 if (stunned[act]) {
 pop(act, "ОГЛУШЕНИЙ", "#facc15");
 snd("stun");
 ev.push(`${P[act].name} пропускає хід`);
 thaw(act);
 upd();
 await sl(650);
 continue;
 }

 let c = pl[act];
 let mimicMult = 1;
 const half = !!fz[act];

 // Крижаний Щит / Заморозка: спецкарта замороженого гравця блокується повністю
 if ((half || sfz[act]) && isSp(c.t)) {
 pop(act, "ЗАБЛОКОВАНО", "#7dd3fc");
 snd("shatter");
 frostShards(seatC(act).x, seatC(act).y, 14, 70);
 ev.push(`${P[act].name}: «${cardName(c)}» заблоковано кригою`);
 P[act].lastRoundAction = { kind: "other", val: 0 };
 thaw(act);
 upd();
 await sl(750);
 continue;
 }

 const sIdxA = P[act].tourIdx ?? act; if (SPEC_POOL.includes(c.t) && STAT[sIdxA]) STAT[sIdxA].specs++;
 const opp0 = pl[def];
 // спецкарта замороженого суперника не діє (не блокує і не відбиває)
 let opp = ((fz[def] || sfz[def]) && isSp(opp0.t)) ? { t: "_", r: opp0.r } : opp0;
 let dmg = 0, suit = "", sc = "#fff", vDrained = false, charybdisBonus = 0;
 let boreasBonus = false, apolloIgnored = false, moiraiFatal = false, aresEnraged = false, typhonShatter = false, fireWrathBonus = false, zeusBoosted = false, zeusStrippedCols = [], charonExec = false;
 let phoenixBoost = false, gorgonDet = 0, nemBonus = 0, diceD1 = 0, diceD2 = 0, diceDouble = false, minosBonus = false, troyBonus = 0, pandoraEffects = [];
 let thanatosExec = false, piercerBrokeAegis = false, sparkHitShield = false;

 if (isSp(c.t) && ULT_DATA[c.t] && !shown[act]) {
 shown[act] = true;
 await ultFx(c.t, { reactive: false, actorIdx: act });
 if (myGame !== gameId) return;
 }
 // МІМІКРІЯ (c): копіює карту опонента з коефіцієнтом 125%
 if (c.t === "c") {
 const oppCard = pl[def];
 if (oppCard && oppCard.t !== "c") {
 c = Object.assign({}, oppCard, { b: Math.round((oppCard.b || 0) * 1.25) });
 mimicMult = 1.25;
 await mimicMorphFx(act, c);
 ev.push(`${P[act].name}: Мімікрія копіює «${cardName(oppCard)}» (×1.25)!`);
 } else {
 c = { t: "d", r: 3 };
 mimicMult = 1.25;
 await mimicMorphFx(act, c);
 ev.push(`${P[act].name}: Мімікрія завдає ртутного удару!`);
 }
 }
 if (c.t === "m" || c.t === "s") P[act].lastRoundAction = { kind: "other", val: 0 };

 if (c.t === "Z" && opp.t === "s") { piercerBrokeAegis = true; shown[def] = true; opp = { t: "_", r: opp.r }; pop(def, "БЛОК ПРОБИТО", "#a78bfa"); }
 const wk = P[act].weak;
 if (wk) {
  P[act].weak = false;
  if (c.t === "η") { apolloIgnored = true; pop(act, "ІГНОР СЛАБКОСТІ", "#fde047"); }
  else pop(act, "−30% POW", "#fb7185");
 }
 if (c.t === "o") {
 P[def].fx = P[def].fx.filter(x => x.t === "p" || x.t === "b" || x.t === "bld");
 P[def].thorn = 0; P[def].shellDef = 0; P[def].iceArmor = 0; P[def].hermesShadow = 0; P[def].forgeBuff = 0;
 P[def].stoneSkinRounds = 0; P[def].dragonBloodActive = 0; P[def].valkyrieBuff = 0; P[def].tempShield = 0;
 if (opp.t === "s" || opp.t === "m") { shown[def] = true; opp = { t: "_", r: opp.r }; pop(def, "ЗАХИСТ ЗНИЩЕНО", "#38bdf8"); }
 ev.push(`${P[act].name}: Мйольнір розсіює бафи ${P[def].name}`);
 }
 if (c.t === "ξ") {
  const stKeys = Object.keys(EFFECT_DEFS).filter(k => EFFECT_DEFS[k].active(P[def]));
  const zeusCount = stKeys.length + (((P[def].relicShield || 0) + (P[def].tempShield || 0)) > 0 ? 1 : 0) + ((opp.t === "s" || opp.t === "m") ? 1 : 0);
  zeusBoosted = zeusCount >= 2;
  if (P[def].shellDef > 0) zeusStrippedCols.push("#38bdf8");
  if (P[def].iceArmor > 0) zeusStrippedCols.push("#7dd3fc");
  if (P[def].hermesShadow > 0) zeusStrippedCols.push("#c084fc");
  if (P[def].forgeBuff > 0) zeusStrippedCols.push("#fb923c");
  if (P[def].stoneSkinRounds > 0) zeusStrippedCols.push("#f97316");
  if (P[def].dragonBloodActive > 0) zeusStrippedCols.push("#f43f5e");
  if (P[def].thorn > 0) zeusStrippedCols.push("#e11d48");
  if ((P[def].relicShield || 0) + (P[def].tempShield || 0) > 0) zeusStrippedCols.push("#7dd3fc");
  if ((P[def].fx || []).some(x => x.t === "g")) zeusStrippedCols.push("#4ade80");
  if (opp.t === "s" || opp.t === "m") zeusStrippedCols.push("#fde047");
  P[def].fx = P[def].fx.filter(x => x.t === "p" || x.t === "b" || x.t === "bld");
  P[def].thorn = 0; P[def].shellDef = 0; P[def].relicShield = 0; P[def].tempShield = 0;
  P[def].iceArmor = 0; P[def].hermesShadow = 0; P[def].forgeBuff = 0;
  P[def].stoneSkinRounds = 0; P[def].dragonBloodActive = 0; P[def].valkyrieBuff = 0;
  if (opp.t === "s" || opp.t === "m") { shown[def] = true; opp = { t: "_", r: opp.r }; pop(def, "БАР'ЄР ЗНИЩЕНО", "#fde047"); }
  if (zeusStrippedCols.length) ev.push(`${P[act].name}: Длань Зевса розсіює всі бафи й щити ${P[def].name}!`);
 }
 if (c.t === "e") {
 const sIdx = await syncRng(act, "suit", 4);
 if (myGame !== gameId) return;
 const S = SUITS[sIdx % 4]; suit = S.k; sc = S.c; await suitFx(S);
 if (suit === "spade" && (opp.t === "s" || opp.t === "m")) { shown[def] = true; opp = { t: "_", r: opp.r }; pop(def, "ЩИТ ПРОБИТО", "#a78bfa"); }
 ev.push(`${P[act].name}: Преферанс ${S.k} ${S.n}`);
 }
 // КРИЖАНИЙ ЩИТ (i): «Крижаний панцир» (40% вхідної шкоди / 60% відбиття кригою) + блок спецкарти ворога на 1 хід
 if (c.t === "i") {
 await iceFx(act, def);
 if (!iceArmorUsed[act]) {
  P[act].iceArmor = 1;
  pop(act, "КРИЖАНИЙ ПАНЦИР 60%", "#38bdf8");
 }
 P[def].specFreeze = 1;
 if (act === steps[0].act) sfz[def] = true;
 pop(def, "БЛОК СПЕЦКАРТ (1)", "#7dd3fc");
 P[act].lastRoundAction = { kind: "other", val: 0 };
 ev.push(iceArmorUsed[act]
  ? `${P[act].name}: Крижаний Щит заморожує спецкарту ${P[def].name} на 1 хід!`
  : `${P[act].name}: Крижаний Щит активує «Крижаний панцир» (60% відбиття кригою) та блокує спецкарту ${P[def].name} на 1 хід!`);
 thaw(act);
 upd();
 await sl(620);
 continue;
 }

 // ТІНЬ ГЕРМЕСА (Ξ): «Примарний крок» — 65% ухилення + контратака 20, або 35% провал (+15 HP якщо вижив)
 if (c.t === "Ξ") {
 if (!hermesUsed[act]) {
  await hermesShadowActivateFx(act);
  P[act].hermesShadow = 1;
  pop(act, "ТІНЬ ГЕРМЕСА 65%", "#c084fc");
  ev.push(`${P[act].name}: Тінь Гермеса огортає примарним кроком (65% ухилення + контратака 20, або +15 HP при провалі)!`);
 } else {
  ev.push(`${P[act].name}: Тінь Гермеса вже спрацювала на вхідну атаку в цій дуелі.`);
 }
 P[act].lastRoundAction = { kind: "other", val: 0 };
 thaw(act);
 upd();
 await sl(480);
 continue;
 }

 // ПІСНЯ СИРЕН (Υ): краде найсильнішу карту лікування/захисту з руки ворога; якщо немає — 30 прямої шкоди
 if (c.t === "Υ") {
 const isStealable = x => HEAL_CARDS.includes(x.t) || "smiΛΞ".includes(x.t);
 const candidates = (P[def].hand || []).map((x, idx) => ({ x, idx })).filter(o => isStealable(o.x));
 if (candidates.length > 0) {
  candidates.sort((u, v) => ((v.x.r || 0) * 18 + val(v.x, P[def].hp) + (isSp(v.x.t) ? 12 : 0)) - ((u.x.r || 0) * 18 + val(u.x, P[def].hp) + (isSp(u.x.t) ? 12 : 0)));
  const bestIdx = candidates[0].idx;
  const stolen = P[def].hand[bestIdx];
  await sirenSongFx(act, def, stolen, () => {
   P[def].hand.splice(bestIdx, 1);
   stolen.pz = 0; stolen.twLock = 0;
   if (P[act].hand.length >= 9) {
    let wIdx = 0, wScore = Infinity;
    P[act].hand.forEach((hc, hi) => {
     const scH = val(hc, P[act].hp) + (hc.r || 0) * 6 + (isSp(hc.t) ? 25 : 0);
     if (scH < wScore) { wScore = scH; wIdx = hi; }
    });
    P[act].hand[wIdx] = stolen;
   } else {
    P[act].hand.push(stolen);
   }
   pop(act, `ВИКРАДЕНО: ${cardName(stolen)}!`, "#2dd4bf");
   pop(def, `ВТРАТА: ${cardName(stolen)}`, "#c084fc");
   if ((P[act].tourIdx ?? act) === 0 || (P[def].tourIdx ?? def) === 0) renderHand();
  });
  P[act].lastRoundAction = { kind: "other", val: 0 };
  ev.push(`${P[act].name}: Пісня Сирен заманює й викрадає «${cardName(stolen)}» з руки ${P[def].name}!`);
 } else {
  P[act].attackedThisRound = true;
  let sDmg = val(c, P[act].hp);
  if (mimicMult !== 1) sDmg = Math.round(sDmg * mimicMult);
  if (P[act].fortuneBonus > 0) {
   sDmg += P[act].fortuneBonus;
   P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
   pop(act, "+15 ФОРТУНА!", "#facc15");
  }
  if (wk) sDmg = Math.round(sDmg * 0.7);
  sDmg = applyValkyrieBuff(act, sDmg);
  sDmg = applyForge(act, sDmg, c.t);
  sDmg = dmgAmt(sDmg, c);
  P[act].lastRoundAction = { kind: "dmg", val: sDmg };
  const hermesRes = await tryHermesDodge(act, def);
  if (hermesRes === "abort") return;
  if (hermesRes === "dodged") {
   thaw(act); upd(); await sl(480);
   if (!P[act].alive) break;
   continue;
  }
  sDmg = applyStoneSkin(def, sDmg);
  sDmg = consumeFlatShield(def, sDmg);
  if (P[def].shellDef > 0 && sDmg > 0) {
   const blocked = Math.max(1, Math.round(sDmg * 0.25));
   sDmg = Math.max(0, sDmg - blocked); P[def].shellDef = 0;
   pop(def, `ПАНЦИР −25% (−${blocked})`, "#38bdf8"); snd("shield");
  }
  const arS = await applyAriadneCut(def, sDmg);
  if (arS.abort) return;
  sDmg = arS.dmg;
  if (opp.t === "s") {
   if (!(await triggerReactiveUlt(def, "s"))) return;
   const counter = dmgAmt(val(opp, P[def].hp), opp);
   pop(def, "БЛОК!", "#3fb8a8"); burst(def, "#3fb8a8"); snd("shield");
   await sl(300);
   P[act].hp -= counter;
   await orb(def, act, "#3fb8a8");
   hit(act, counter);
   ev.push(`${P[def].name} блокує Пісню Сирен та б’є у відповідь −${counter}`);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
  } else if (opp.t === "m") {
   if (!(await triggerReactiveUlt(def, "m"))) return;
   await perseusMirrorFx(act, def, () => {
    pop(def, "ВІДБИТТЯ!", "#e879f9"); burst(def, "#e879f9");
    P[act].hp -= sDmg; hit(act, sDmg);
   });
   ev.push(`${P[def].name} відбиває Пісню Сирен (−${sDmg} HP) назад у ${P[act].name}!`);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
  } else {
   const iceRes = await consumeIceArmor(def, sDmg);
   if (iceRes.abort) return;
   sDmg = iceRes.taken;
   await sirenSongFx(act, def, null, () => {
    const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
    if (STAT[sIdxD]) { STAT[sIdxD].dmg += sDmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, sDmg); }
    if ((P[act].tourIdx ?? act) === 0 && sDmg > PROFILE.bestHit) { PROFILE.bestHit = sDmg; saveProfile(); }
    P[def].hp -= sDmg;
    hit(def, sDmg);
   });
   ev.push(`${P[act].name}: у ${P[def].name} немає карт лікування/захисту — Пісня Сирен завдає −${sDmg} прямої шкоди!`);
   if (iceRes.reflected > 0) await triggerIceReflect(act, def, iceRes.reflected);
   if (hermesRes === "consolation") await applyHermesConsolation(def);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
   if (P[def].hp <= 0 && resolveDeathOrSave(def, ev)) { upd(); break; }
  }
 }
 thaw(act);
 upd();
 await sl(480);
 continue;
 }

 if (c.t === "N") {
 const avgHp = Math.max(1, Math.round((P[act].hp + P[def].hp) / 2));
 await nemesisScalesFx(act, def, avgHp);
 P[act].lastRoundAction = { kind: "other", val: 0 };
 ev.push(`${P[act].name}: Терези Немезиди вирівнюють здоров'я до ${avgHp} HP!`);
 thaw(act);
 upd();
 await sl(550);
 continue;
 }

 if (c.t === "w") {
 if (RANKED_MODE) {
  await weirdDealFx(act, def, () => {
   applyRankedTempHandSwap(act);
   applyRankedTempHandSwap(def);
   pop(act, "ТИМЧ. ОБМІН (1 ХІД)!", "#c084fc");
   pop(def, "ТИМЧ. ОБМІН (1 ХІД)!", "#c084fc");
   burst(act, "#c084fc");
   burst(def, "#c084fc");
   upd();
  });
  P[act].lastRoundAction = { kind: "other", val: 0 };
  ev.push(`${P[act].name}: Дивна Угода тимчасово (на 1 хід) замінює руки картами тієї ж рідкості!`);
 } else {
  await weirdDealFx(act, def, () => {
  const tmp = P[act].hand;
  P[act].hand = P[def].hand;
  P[def].hand = tmp;
  pop(act, "ОБМІН!", "#c084fc");
  pop(def, "ОБМІН!", "#c084fc");
  burst(act, "#c084fc");
  burst(def, "#c084fc");
  upd();
  });
  P[act].lastRoundAction = { kind: "other", val: 0 };
  ev.push(`${P[act].name} міняється картами з ${P[def].name}!`);
 }
 thaw(act);
 upd();
 await sl(320);
 continue;
 }

 // 2. ДЗЕРКАЛО НАРЦИСА (Σ): «Сліпуче самолюбство» — 75% останньої атаки ворога / 100% останнього хілу / інакше +22 HP та +12 броні
 if (c.t === "Σ") {
  const foeAct = P[def].lastRoundAction;
  if (foeAct && foeAct.kind === "dmg" && foeAct.val > 0) {
   P[act].attackedThisRound = true;
   let nDmg = Math.max(1, Math.round(foeAct.val * 0.75));
   if (mimicMult !== 1) nDmg = Math.round(nDmg * mimicMult);
   if (P[act].fortuneBonus > 0) {
    nDmg += P[act].fortuneBonus;
    P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
    pop(act, "+15 ФОРТУНА!", "#facc15");
   }
   if (wk) nDmg = Math.round(nDmg * 0.7);
   nDmg = applyValkyrieBuff(act, nDmg);
   nDmg = applyForge(act, nDmg, c.t);
   nDmg = dmgAmt(nDmg, c);
   P[act].lastRoundAction = { kind: "dmg", val: nDmg };
   const hermesRes = await tryHermesDodge(act, def);
   if (hermesRes === "abort") return;
   if (hermesRes === "dodged") {
    thaw(act); upd(); await sl(480);
    if (!P[act].alive) break;
    continue;
   }
   nDmg = applyStoneSkin(def, nDmg);
   nDmg = consumeFlatShield(def, nDmg);
   if (P[def].shellDef > 0 && nDmg > 0) {
    const blocked = Math.max(1, Math.round(nDmg * 0.25));
    nDmg = Math.max(0, nDmg - blocked); P[def].shellDef = 0;
    pop(def, `ПАНЦИР −25% (−${blocked})`, "#38bdf8"); snd("shield");
   }
   const arN = await applyAriadneCut(def, nDmg);
   if (arN.abort) return;
   nDmg = arN.dmg;
   const iceRes = await consumeIceArmor(def, nDmg);
   if (iceRes.abort) return;
   nDmg = iceRes.taken;
   await narcissusMirrorFx(act, def, true, () => {
    const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
    if (STAT[sIdxD]) { STAT[sIdxD].dmg += nDmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, nDmg); }
    if ((P[act].tourIdx ?? act) === 0 && nDmg > PROFILE.bestHit) { PROFILE.bestHit = nDmg; saveProfile(); }
    P[def].hp -= nDmg;
    hit(def, nDmg);
   });
   ev.push(`${P[act].name}: Дзеркало Нарциса відображає 75% останньої атаки ${P[def].name} (−${nDmg} HP)!`);
   if (iceRes.reflected > 0) await triggerIceReflect(act, def, iceRes.reflected);
   if (hermesRes === "consolation") await applyHermesConsolation(def);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
   if (P[def].hp <= 0 && resolveDeathOrSave(def, ev)) { upd(); break; }
  } else if (foeAct && foeAct.kind === "heal" && foeAct.val > 0) {
   let hCopy = applyRelicHealBonus(act, healAmt(Math.round(foeAct.val * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act);
   if (P[act].fortuneBonus > 0) {
    hCopy += P[act].fortuneBonus;
    P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
    pop(act, "+15 ФОРТУНА!", "#facc15");
   }
   P[act].lastRoundAction = { kind: "heal", val: hCopy };
   await narcissusMirrorFx(act, def, false, () => {
    if (P[act].revHeal > 0) {
     P[act].revHeal = 0;
     reverseHealImpact(act, hCopy);
     ev.push(`${P[act].name}: Прокляття Ереба обертає Дзеркало Нарциса на −${hCopy} HP!`);
    } else if (P[act].noHeal > 0) {
     P[act].noHeal = 0; P[act].nhAge = 0;
     pop(act, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
    } else {
     P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hCopy);
     recordHeal(act, hCopy, true);
     pop(act, `+${hCopy} HP (100% КОПІЯ)`, "#34d399");
    }
   });
   ev.push(`${P[act].name}: Дзеркало Нарциса повністю копіює останнє лікування ${P[def].name} (+${hCopy} HP)!`);
  } else {
   let hSelf = applyRelicHealBonus(act, healAmt(Math.round(22 * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act);
   if (P[act].fortuneBonus > 0) {
    hSelf += P[act].fortuneBonus;
    P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
    pop(act, "+15 ФОРТУНА!", "#facc15");
   }
   const armorGain = Math.round(12 * mimicMult);
   P[act].lastRoundAction = { kind: "heal", val: hSelf };
   await narcissusMirrorFx(act, def, false, () => {
    if (P[act].revHeal > 0) {
     P[act].revHeal = 0;
     reverseHealImpact(act, hSelf);
     ev.push(`${P[act].name}: Прокляття Ереба обертає Дзеркало Нарциса на −${hSelf} HP!`);
    } else if (P[act].noHeal > 0) {
     P[act].noHeal = 0; P[act].nhAge = 0;
     pop(act, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
    } else {
     P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hSelf);
     recordHeal(act, hSelf, true);
     pop(act, `+${hSelf} HP`, "#34d399");
    }
    P[act].relicShield = (P[act].relicShield || 0) + armorGain;
    pop(act, `+${armorGain} БРОНІ`, "#38bdf8");
    snd("shield");
   });
   ev.push(`${P[act].name}: Дзеркало Нарциса дарує +${hSelf} HP та +${armorGain} броні!`);
  }
  thaw(act);
  upd();
  await sl(520);
  continue;
 }

 // 3. КАЙДАНИ КРОНОСА (Θ): «Петля часу» — 22 шкоди + блокує найсильнішу карту шкоди (−25% назавжди) + подовжує дебафи (+1 раунд)
 if (c.t === "Θ") {
  P[act].attackedThisRound = true;
  let kDmg = val(c, P[act].hp);
  if (mimicMult !== 1) kDmg = Math.round(kDmg * mimicMult);
  if (P[act].fortuneBonus > 0) {
   kDmg += P[act].fortuneBonus;
   P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
   pop(act, "+15 ФОРТУНА!", "#facc15");
  }
  if (wk) kDmg = Math.round(kDmg * 0.7);
  kDmg = applyValkyrieBuff(act, kDmg);
  kDmg = applyForge(act, kDmg, c.t);
  kDmg = dmgAmt(kDmg, c);
  P[act].lastRoundAction = { kind: "dmg", val: kDmg };
  const hermesRes = await tryHermesDodge(act, def);
  if (hermesRes === "abort") return;
  if (hermesRes === "dodged") {
   thaw(act); upd(); await sl(480);
   if (!P[act].alive) break;
   continue;
  }
  kDmg = applyStoneSkin(def, kDmg);
  kDmg = consumeFlatShield(def, kDmg);
  if (P[def].shellDef > 0 && kDmg > 0) {
   const blocked = Math.max(1, Math.round(kDmg * 0.25));
   kDmg = Math.max(0, kDmg - blocked); P[def].shellDef = 0;
   pop(def, `ПАНЦИР −25% (−${blocked})`, "#38bdf8"); snd("shield");
  }
  const arK = await applyAriadneCut(def, kDmg);
  if (arK.abort) return;
  kDmg = arK.dmg;
  if (opp.t === "s") {
   if (!(await triggerReactiveUlt(def, "s"))) return;
   const counter = dmgAmt(val(opp, P[def].hp), opp);
   pop(def, "БЛОК!", "#3fb8a8"); burst(def, "#3fb8a8"); snd("shield");
   await sl(300);
   P[act].hp -= counter;
   await orb(def, act, "#3fb8a8");
   hit(act, counter);
   ev.push(`${P[def].name} блокує Кайдани Кроноса та б’є у відповідь −${counter}`);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
  } else if (opp.t === "m") {
   if (!(await triggerReactiveUlt(def, "m"))) return;
   await perseusMirrorFx(act, def, () => {
    pop(def, "ВІДБИТТЯ!", "#e879f9"); burst(def, "#e879f9");
    P[act].hp -= kDmg; hit(act, kDmg);
    applyTimeWarp(act, `${P[def].name} відбиває Кайдани Кроноса (−${kDmg} HP) у ${P[act].name}`);
   });
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
  } else {
   const iceRes = await consumeIceArmor(def, kDmg);
   if (iceRes.abort) return;
   kDmg = iceRes.taken;
   await kronosChainsFx(act, def, () => {
    const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
    if (STAT[sIdxD]) { STAT[sIdxD].dmg += kDmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, kDmg); }
    if ((P[act].tourIdx ?? act) === 0 && kDmg > PROFILE.bestHit) { PROFILE.bestHit = kDmg; saveProfile(); }
    P[def].hp -= kDmg;
    hit(def, kDmg);
    applyTimeWarp(def, `${P[act].name}: Кайдани Кроноса (−${kDmg} HP) сковують ${P[def].name}`);
   });
   if (iceRes.reflected > 0) await triggerIceReflect(act, def, iceRes.reflected);
   if (hermesRes === "consolation") await applyHermesConsolation(def);
   if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
   if (P[def].hp <= 0 && resolveDeathOrSave(def, ev)) { upd(); break; }
  }
  thaw(act);
  upd();
  await sl(520);
  continue;
 }

 // 4. НИТЬ АРІАДНИ (Λ): «Порятунок з Лабіринту» — −65% вхідної шкоди + повне очищення (+18 HP при дебафі) + заміна 1 найслабшої карти
 if (c.t === "Λ") {
  const hadDebuff = hasAnyDebuff(P[act]);
  const hadFrost = !!P[act].frost || (P[act].specFreeze || 0) > 0;
  let repCard = null, weakIdx = -1, oldName = "";
  const repPool = CODEX_ENTRIES.filter(e => !isSp(e.t) && e.r >= 1 && e.r <= 3 && e.t !== "Π");
  if ((P[act].hand || []).length > 0 && repPool.length > 0) {
   let minSc = Infinity;
   P[act].hand.forEach((hc, hi) => {
    const scH = val(hc, P[act].hp) + (hc.r || 0) * 6 + (isSp(hc.t) ? 25 : 0);
    if (scH < minSc) { minSc = scH; weakIdx = hi; }
   });
   const pickR = await syncRng(act, "ariadne_rep", repPool.length);
   if (myGame !== gameId) return;
   const chosen = repPool[pickR % repPool.length];
   repCard = { t: chosen.t, r: chosen.r };
   oldName = cardName(P[act].hand[weakIdx]);
  }
  const cleanHeal = hadDebuff ? applyRelicHealBonus(act, healAmt(18, c), act === steps[1].act) : 0;
  await ariadneThreadFx(act, def, hadDebuff ? "cleanse" : null, () => {
   clearAllNegativeEffects(P[act]);
   if (hadFrost) { fz[act] = false; sfz[act] = false; }
   if (!ariadneUsed[act]) pop(act, "НИТЬ −65%", "#fde047");
   if (hadDebuff) {
    P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + cleanHeal);
    recordHeal(act, cleanHeal, false);
    pop(act, `ОЧИЩЕНО +${cleanHeal} HP`, "#4ade80");
    snd("heal");
   }
   if (weakIdx >= 0 && repCard && P[act].hand[weakIdx]) {
    P[act].hand[weakIdx] = repCard;
    pop(act, `ЗАМІНА: ${cardName(repCard)}`, "#fde047");
   }
   if ((P[act].tourIdx ?? act) === 0) renderHand();
  });
  P[act].lastRoundAction = { kind: "other", val: 0 };
  const arParts = ["−65% вхідної шкоди в дуелі"];
  if (hadDebuff) arParts.push(`знято всі дебафи й відновлено +${cleanHeal} HP`);
  if (repCard) arParts.push(`замінено «${oldName}» → «${cardName(repCard)}»`);
  ev.push(`${P[act].name}: Нить Аріадни — ${arParts.join(", ")}!`);
  thaw(act);
  upd();
  await sl(520);
  continue;
 }

 // 6. СКИПЕТР АЇДА (Ψ): −15 HP собі, −38 HP ворогу; при ≤ 35 HP +15 HP віддача темряви
 if (c.t === "Ψ") {
  P[act].attackedThisRound = true;
  let hDmg = val(c, P[act].hp);
  if (mimicMult !== 1) hDmg = Math.round(hDmg * mimicMult);
  if (P[act].fortuneBonus > 0) {
   hDmg += P[act].fortuneBonus;
   P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
   pop(act, "+15 ФОРТУНА!", "#facc15");
  }
  if (wk) hDmg = Math.round(hDmg * 0.7);
  hDmg = applyValkyrieBuff(act, hDmg);
  hDmg = applyForge(act, hDmg, c.t);
  hDmg = dmgAmt(hDmg, c);
  P[act].lastRoundAction = { kind: "dmg", val: hDmg };
  const hermesRes = await tryHermesDodge(act, def);
  if (hermesRes === "abort") return;
  if (hermesRes === "dodged") {
   P[act].hp -= 15;
   pop(act, "−15 ЖЕРТВА", "#f43f5e");
   if (P[act].hp <= 0) resolveDeathOrSave(act, ev);
   thaw(act); upd(); await sl(480);
   if (!P[act].alive) break;
   continue;
  }
  hDmg = applyStoneSkin(def, hDmg);
  hDmg = consumeFlatShield(def, hDmg);
  if (P[def].shellDef > 0 && hDmg > 0) {
   const blocked = Math.max(1, Math.round(hDmg * 0.25));
   hDmg = Math.max(0, hDmg - blocked); P[def].shellDef = 0;
   pop(def, `ПАНЦИР −25% (−${blocked})`, "#38bdf8"); snd("shield");
  }
  const arH = await applyAriadneCut(def, hDmg);
  if (arH.abort) return;
  hDmg = arH.dmg;
  const willRecoilHeal = (P[act].hp - 15) > 0 && (P[act].hp - 15) <= 35;
  if (opp.t === "s") {
   if (!(await triggerReactiveUlt(def, "s"))) return;
   P[act].hp -= 15;
   pop(act, "−15 ЖЕРТВА", "#f43f5e");
   const counter = dmgAmt(val(opp, P[def].hp), opp);
   pop(def, "БЛОК!", "#3fb8a8"); burst(def, "#3fb8a8"); snd("shield");
   await sl(300);
   P[act].hp -= counter;
   await orb(def, act, "#3fb8a8");
   hit(act, counter);
   ev.push(`${P[def].name} блокує Скипетр Аїда та б’є у відповідь −${counter}`);
  } else if (opp.t === "m") {
   if (!(await triggerReactiveUlt(def, "m"))) return;
   P[act].hp -= 15;
   pop(act, "−15 ЖЕРТВА", "#f43f5e");
   await perseusMirrorFx(act, def, () => {
    pop(def, "ВІДБИТТЯ!", "#e879f9"); burst(def, "#e879f9");
    P[act].hp -= hDmg; hit(act, hDmg);
   });
   ev.push(`${P[def].name} відбиває Скипетр Аїда (−${hDmg} HP) назад у ${P[act].name}!`);
  } else {
   const iceRes = await consumeIceArmor(def, hDmg);
   if (iceRes.abort) return;
   hDmg = iceRes.taken;
   await hadesScepterFx(act, def, willRecoilHeal,
    () => {
     P[act].hp -= 15;
     pop(act, "−15 ЖЕРТВА", "#f43f5e");
     const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
     if (STAT[sIdxD]) { STAT[sIdxD].dmg += hDmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, hDmg); }
     if ((P[act].tourIdx ?? act) === 0 && hDmg > PROFILE.bestHit) { PROFILE.bestHit = hDmg; saveProfile(); }
     P[def].hp -= hDmg;
     hit(def, hDmg);
    },
    () => {
     if (P[act].hp > 0 && P[act].hp <= 35) {
      let rec = healAmt(15, c);
      if (P[act].noHeal > 0) {
       P[act].noHeal = 0; P[act].nhAge = 0;
       pop(act, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
      } else {
       P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + rec);
       recordHeal(act, rec, false);
       pop(act, `+${rec} ВІДДАЧА ТЕМРЯВИ`, "#c084fc");
       ev.push(`${P[act].name}: віддача темряви повертає +${rec} HP!`);
      }
     }
    }
   );
   ev.push(`${P[act].name}: Скипетр Аїда (жертва −15 HP) вражає ${P[def].name} на −${hDmg} HP!`);
   if (iceRes.reflected > 0) await triggerIceReflect(act, def, iceRes.reflected);
   if (hermesRes === "consolation") await applyHermesConsolation(def);
  }
  if (P[act].hp <= 0) resolveDeathOrSave(act, ev);
  if (P[def].hp <= 0) resolveDeathOrSave(def, ev);
  thaw(act);
  upd();
  await sl(540);
  if (!P[act].alive || !P[def].alive) break;
  continue;
 }

 // 7. КОЛЕСО ФОРТУНИ (Π): оновлює руку новими картами + дає +15 до першої атаки або лікування
 if (c.t === "Π") {
  if (RANKED_MODE) {
   await fortuneWheelFx(act, () => {
    applyRankedTempHandSwap(act);
    P[act].fortuneBonus = 15;
    P[act].fortuneKeep = 1;
    pop(act, "ТИМЧ. РУКА (1 ХІД) · +15!", "#facc15");
    if ((P[act].tourIdx ?? act) === 0) renderHand();
   });
   P[act].lastRoundAction = { kind: "other", val: 0 };
   ev.push(`${P[act].name}: Колесо Фортуни тимчасово (на 1 хід) замінює руку картами тієї ж рідкості та дає +15!`);
  } else {
   const count = Math.max(1, P[act].hand.length);
   const dealFresh = () => dealPool(act, CUR_ARENA).filter(x => x.t !== "Π").slice(0, count);
   const nextHand = isOnline()
    ? await DCARD_NET.syncRefillHand(`fw_t${turn}_s${P[act].netSeat ?? act}`, dealFresh, myGame)
    : dealFresh();
   if (myGame !== gameId) return;
   await fortuneWheelFx(act, () => {
    P[act].hand = nextHand.slice(0, count);
    P[act].fortuneBonus = 15;
    P[act].fortuneKeep = 1;
    pop(act, "НОВА РУКА · +15!", "#facc15");
    if ((P[act].tourIdx ?? act) === 0) renderHand();
   });
   P[act].lastRoundAction = { kind: "other", val: 0 };
   ev.push(`${P[act].name}: Колесо Фортуни оновлює руку та дає +15 до першої атаки або лікування!`);
  }
  thaw(act);
  upd();
  await sl(540);
  continue;
 }


 if (half && "dpfvzxukboaqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζθικλμνξωΧБДГПЦЖШЮФЙИЧЩЯЇЛЄҐ".includes(c.t)) pop(act, "−50%", "#7dd3fc");
 if (half && c.t === "η") { apolloIgnored = true; pop(act, "ІГНОР МОРОЗУ", "#fde047"); }

 if (c.t === "p") {
 P[act].attackedThisRound = true;
 P[act].lastRoundAction = { kind: "other", val: 0 };
 const hermesResP = await tryHermesDodge(act, def);
 if (hermesResP === "abort") return;
 if (hermesResP === "dodged") {
  thaw(act); upd(); await sl(480);
  if (!P[act].alive) break;
  continue;
 }
 if (opp.t === "s") {
 if (!(await triggerReactiveUlt(def, "s"))) return;
 pop(def, "БЛОК!", "#3fb8a8"); burst(def, "#3fb8a8"); snd("shield");
 ev.push(`${P[def].name} блокує отруту`);
 } else {
 if (opp.t === "m") {
  if (!(await triggerReactiveUlt(def, "m"))) return;
 }
 const victim = opp.t === "m" ? act : def;
 await orb(act, victim, "#8bd35a");
 addFx(victim, c, half, act);
 ev.push(opp.t === "m" ? `${P[def].name} дзеркалить отруту в ${P[act].name}!` : `${P[act].name} отруює ${P[def].name}${half ? " (слабше)" : ""}`);
 if (victim === def && hermesResP === "consolation") await applyHermesConsolation(def);
 }
 }
 if (!c._colHex && c.t === "g") {
 P[act].healedInMatch = true;
 P[act].healedCardThisRound = true;
 P[act].healsPlayedCount = (P[act].healsPlayedCount || 0) + 1;
 addFx(act, c);
 if (P[act].fx.length) {
  const lastFxG = P[act].fx[P[act].fx.length - 1];
  if (P[act].fortuneBonus > 0) {
   lastFxG.v += P[act].fortuneBonus;
   P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
   pop(act, "+15 ФОРТУНА!", "#facc15");
  }
  if (P[act].eternalYouthBonus > 0) {
   lastFxG.v = Math.ceil(lastFxG.v * 1.25);
  }
  P[act].roundHealAmt = (P[act].roundHealAmt || 0) + lastFxG.v;
  P[act].lastRoundAction = { kind: "heal", val: lastFxG.v };
 }
 if (P[act].boreasCut > 0 && P[act].fx.length) {
  const lastFxBr = P[act].fx[P[act].fx.length - 1];
  lastFxBr.v = Math.max(1, Math.round(lastFxBr.v * 0.7));
  pop(act, "БОРЕЙ −30%", "#7dd3fc");
 }
 if (P[act].disorient > 0 && P[act].fx.length) {
  P[act].disorient = 0; P[act].dsAge = 0;
  const lastFx = P[act].fx[P[act].fx.length - 1];
  lastFx.v = Math.max(1, Math.round(lastFx.v * 0.5));
  pop(act, "ДЕЗОРІЄНТАЦІЯ −50%", "#c084fc");
  ev.push(`${P[act].name}: Дезорієнтація послаблює відновлення вдвічі (+${lastFx.v} HP/коло)`);
 } else {
  ev.push(`${P[act].name} відновлення (${DUR[c.r] + durBonus()} кола)`);
 }
 if (P[act].dragonBloodActive > 0 && P[act].fx.length) {
  P[act].dragonBloodActive = 0;
  const baseFx = P[act].fx[P[act].fx.length - 1];
  const echoV = Math.ceil(baseFx.v * 0.5);
  P[act].fx.push({ t: "g", v: echoV, left: baseFx.left });
  await dragonBloodEchoFx(act, echoV);
  pop(act, `+${echoV}×${baseFx.left} (КРОВ ДРАКОНА!)`, "#f43f5e");
  ev.push(`${P[act].name}: «Драконяча кров» додає повторну хвилю регенерації (+${echoV} HP/коло × ${baseFx.left})!`);
 }
 }

 let mainHermesRes = "none";
 if (c._colHex || ["d", "f", "v", "z", "x", "u", "k", "b", "o", "a", "e", "q", "y", "j", "l", "D", "A", "C", "S", "P", "W", "G", "L", "E", "I", "J", "M", "O", "Q", "R", "U", "V", "X", "Y", "Z", "7", "9", "0", "α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ", "ν", "ξ", "ω", "Χ", "Б", "Д", "Г", "П", "Ц", "Ж", "Ш", "Ю", "Ф", "Й", "И", "Ч", "Щ", "Я", "Ї", "Л", "Є", "Ґ"].includes(c.t)) {
 if (c.t !== "e" || suit !== "heart") P[act].attackedThisRound = true;
 if (c.t === "C") {
  c.rolled = (await syncRng(act, "chaos", 31)) + 5;
  if (myGame !== gameId) return;
 }
 if (c.t === "Ч") {
  diceD1 = (await syncRng(act, "dice1", 6)) + 1;
  if (myGame !== gameId) return;
  diceD2 = (await syncRng(act, "dice2", 6)) + 1;
  if (myGame !== gameId) return;
  diceDouble = (diceD1 === diceD2);
  c.rolled = diceDouble ? 28 : Math.round(10 + ((diceD1 + diceD2 - 2) / 10) * 18);
 }
 if (c.t === "Є") {
  c.rolled = (await syncRng(act, "pandora_dmg", 21)) + 25;
  if (myGame !== gameId) return;
  const pPool = ["poison", "burn", "freeze", "vamp", "purge"];
  for (let pk = 0; pk < 3; pk++) {
   const idxP = await syncRng(act, "pandora_e" + pk, pPool.length);
   if (myGame !== gameId) return;
   pandoraEffects.push(pPool.splice(idxP, 1)[0]);
  }
 }
 const defHpBefore = P[def].hp;
 dmg = c._colHex ? c._colHexDmg : val(c, P[act].hp);
 const firstActor = steps[0].act;
 const secondActor = steps[1].act;
 if (c.t === "x" && defHpBefore <= 30) {
  dmg = Math.max(1, Math.round((65 + (c.b || 0)) * (c.twNerf || 1)));
  thanatosExec = true;
  pop(act, "МЕЖА СМЕРТІ: 65!", "#f43f5e");
 }
 if (c.t === "Ф" && P[act].hp < 40) { phoenixBoost = true; dmg += 7; } // Прах Фенікса: 11 / 18 при <40 HP
 if (c.t === "Й" && opp.t !== "s" && opp.t !== "m") {
  gorgonDet = (P[def].fx || []).filter(f => f.t === "p" || f.t === "bld").reduce((s, f) => s + (f.left || 0) * (f.v || 0) * 2, 0);
  if (gorgonDet > 0) dmg += gorgonDet;
 }
 if (c.t === "И") {
  nemBonus = Math.min(12, P[act].lastRoundDmgTaken || 0);
  if (nemBonus > 0) dmg += nemBonus;
 }
 if (c.t === "Щ") {
  const foeHeals = (P[def].hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  const myHeals = (P[act].hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  if (foeHeals > myHeals) { minosBonus = true; dmg += 10; }
 }
 if (c.t === "Я") {
  troyBonus = Math.min(15, (P[def].cardsPlayedCount || 0) * 5);
  if (troyBonus > 0) dmg += troyBonus;
 }
 if (c.t === "П" && act === firstActor) { dmg += 3; pop(act, "ПЕРШИЙ ХІД +3!", "#fde047"); } // Праща Пастуха: 9 / 12 першим
 if (c.t === "Ж" && (P[def].shellDef > 0 || (P[def].relicShield || 0) + (P[def].tempShield || 0) > 0 || P[def].thorn > 0 || P[def].stoneSkinRounds > 0)) { sparkHitShield = true; dmg += 3; pop(act, "ПО ЩИТУ +3!", "#f4a261"); } // Іскра Гефеста: +3 по активному щиту
 if (c.t === "j" && act === secondActor) dmg += 7; // Ікло Фафніра: 18 базово / 25 у захисті (+7)
 if (c.t === "W" && P[act].tookPrevDmg) dmg += 7; // Батіг Фурії: −21 базово / −28 якщо отримував шкоду в попередній дуелі (+7)
 if (c.t === "L" && P[act].hp < 50) dmg += 8; // Спис Ахілла: −34 базово / −42 якщо свого HP < 50 (+8)
 if (c.t === "7" && P[def].hp > P[act].hp) {
  charybdisBonus = Math.min(14, Math.floor((P[def].hp - P[act].hp) / 2));
  dmg += charybdisBonus;
 }
 if (c.t === "ζ" && !hasAnyStatus(P[def])) { boreasBonus = true; dmg += 4; }
 if (c.t === "θ" && P[def].hp <= 40) { moiraiFatal = true; dmg += 8; }
 if (c.t === "κ" && P[act].hp <= 50) { aresEnraged = true; dmg += 10; }
 if (c.t === "λ" && hasAnyDebuff(P[def])) { typhonShatter = true; }
 if (c.t === "ν" && (P[def].healedInMatch || (P[def].fx || []).some(f => f.t === "g"))) { fireWrathBonus = true; dmg += 8; }
 if (c.t === "ξ" && zeusBoosted) { dmg += 15; }
 if (c.t === "ω" && P[def].hp <= 35 && opp.t !== "s" && opp.t !== "m") { charonExec = true; }
 const dSlingBonus = (c.t === "D" && P[def].hp > 80);
 if (c.t === "Q" && hasAnyDebuff(P[def])) dmg += 6; // Дротик: +6 по цілі під дебафом
 if (dSlingBonus) dmg += 6; // Праща Давида: +6 шкоди (разом 22), якщо у ворога > 80 HP
 if (c.t === "e") dmg = { spade: 40, heart: 0, diamond: 15, club: 20 }[suit];
 if (mimicMult !== 1 && dmg > 0) dmg = Math.round(dmg * mimicMult);
 if (P[act].fortuneBonus > 0 && dmg > 0) {
  dmg += P[act].fortuneBonus;
  P[act].fortuneBonus = 0; P[act].fortuneKeep = 0;
  pop(act, "+15 ФОРТУНА!", "#facc15");
 }
 if (wk && dmg > 0 && c.t !== "η") dmg = Math.round(dmg * .7);
 dmg = applyValkyrieBuff(act, dmg);
 dmg = applyForge(act, dmg, c.t);
 if (hasRelic(act, "whetstone_ares") && c.r <= 1 && dmg > 0) dmg += 4;
 if (hasRelic(act, "blood_altar") && c.r >= 3 && dmg > 0) dmg += 12;
 if (hasRelic(act, "depth_silence") && act === secondActor && dmg > 0) dmg += 6;
 if (hasRelic(act, "seal_berserk") && P[act].hp < 40 && dmg > 0) dmg = Math.round(dmg * 1.35);
 if (CUR_ARENA && CUR_ARENA.dmgMult && CUR_ARENA.dmgMult !== 1 && dmg > 0) dmg = Math.max(1, Math.round(dmg * CUR_ARENA.dmgMult));
 if (CUR_ARENA && CUR_ARENA.id === "astral" && c.r === ASTRAL_RARITY && dmg > 0) {
  dmg = Math.max(1, Math.round(dmg * 1.35));
  pop(act, "РЕЗОНАНС +35%!", ASTRAL_META[ASTRAL_RARITY].col);
 }
 if (half && c.t !== "η") dmg = Math.round(dmg / 2);
 if (P[act].atkDebuff && dmg > 0) {
  if (c.t === "η") {
   apolloIgnored = true;
   pop(act, "ІГНОР ОХОЛОДЖЕННЯ", "#fde047");
   P[act].atkDebuff = 0;
  } else {
   dmg = Math.max(0, dmg - P[act].atkDebuff);
   pop(act, "−" + P[act].atkDebuff, "#7dd3fc");
   P[act].atkDebuff = 0;
  }
 }
 if (dmg > 0) P[act].lastRoundAction = { kind: "dmg", val: dmg };

 // ПАЩА ЦЕРБЕРА (Χ): 3 швидкі укуси (~200 мс) — 1-й зриває щит/баф, 2-й накладає кровотечу 6×2, 3-й чиста шкода в HP
 if (c.t === "Χ" && dmg > 0) {
  const b1 = Math.max(1, Math.floor(dmg / 3));
  const b2 = Math.max(1, Math.floor((dmg - b1) / 2));
  const b3 = Math.max(1, dmg - b1 - b2);
  let totalDealt = 0;
  let strippedAny = false;
  const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
  await cerberusMawFx(act, def,
   () => {
    if ((P[def].relicShield || 0) + (P[def].tempShield || 0) > 0 || P[def].shellDef > 0 || P[def].thorn > 0 || P[def].iceArmor > 0 || P[def].hermesShadow > 0 || P[def].stoneSkinRounds > 0 || ariadneMap[def] || opp.t === "s" || opp.t === "m") {
     P[def].relicShield = 0; P[def].tempShield = 0; P[def].shellDef = 0; P[def].thorn = 0;
     P[def].iceArmor = 0; iceArmorUsed[def] = true;
     P[def].hermesShadow = 0; hermesUsed[def] = true;
     P[def].stoneSkinRounds = 0;
     ariadneMap[def] = false;
     if (opp.t === "s" || opp.t === "m") { shown[def] = true; opp = { t: "_", r: opp.r }; }
     strippedAny = true;
     pop(def, "ЩИТ РОЗІРВАНО!", "#38bdf8");
    }
    P[def].hp -= b1; hit(def, b1); totalDealt += b1;
    upd();
   },
   () => {
    if (P[def].hp <= 0) return;
    P[def].hp -= b2; hit(def, b2); totalDealt += b2;
    const cDur = 2 + durBonus();
    P[def].fx.push({ t: "bld", v: 6, left: cDur });
    pop(def, `КРОВОТЕЧА −6×${cDur}`, "#e11d48");
    upd();
   },
   () => {
    if (P[def].hp <= 0) return;
    P[def].hp -= b3; hit(def, b3); totalDealt += b3;
    pop(def, `ЧИСТИЙ УКУС −${b3}`, "#fde047");
    upd();
   }
  );
  if (STAT[sIdxD]) { STAT[sIdxD].dmg += totalDealt; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, totalDealt); }
  if ((P[act].tourIdx ?? act) === 0 && totalDealt > PROFILE.bestHit) { PROFILE.bestHit = totalDealt; saveProfile(); }
  ev.push(`${P[act].name}: Паща Цербера роздирає ${P[def].name} (3 укуси, −${totalDealt} HP${strippedAny ? ", щит зірвано" : ""}, кровотеча −6×${2 + durBonus()})!`);
  if (hasRelic(act, "blade_nosferatu") && totalDealt > 0 && P[act].alive) {
   const nosfH = Math.max(1, Math.round(totalDealt * 0.15));
   if (P[act].revHeal > 0) { P[act].revHeal = 0; await reverseHealImpact(act, nosfH); }
   else if (P[act].noHeal > 0) { P[act].noHeal = 0; P[act].nhAge = 0; pop(act, "ВАМПІРИЗМ СПАЛЕНО!", "#5eead4"); }
   else { P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + nosfH); recordHeal(act, nosfH, false); pop(act, `+${nosfH} HP (НОСФЕРАТУ)`, "#fb7185"); }
  }
  if (CUR_ARENA && CUR_ARENA.vampPct && totalDealt > 0 && P[act].alive) {
   const vampH = Math.max(1, Math.round(totalDealt * CUR_ARENA.vampPct));
   if (P[act].revHeal > 0) { P[act].revHeal = 0; await reverseHealImpact(act, vampH); }
   else if (P[act].noHeal > 0) { P[act].noHeal = 0; P[act].nhAge = 0; pop(act, "ВАМПІРИЗМ СПАЛЕНО!", "#5eead4"); }
   else { P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + vampH); recordHeal(act, vampH, false); pop(act, `+${vampH} HP`, "#fb7185"); }
  }
  if (P[def].hp <= 0 && resolveDeathOrSave(def, ev)) {
   pop(def, "ВИБУВ", "#ef4444");
   ev.push(`${P[def].name} гине у пащі Цербера!`);
   upd(); break;
  }
  thaw(act);
  upd();
  await sl(520);
  continue;
 }

 if (dmg > 0) {
  mainHermesRes = await tryHermesDodge(act, def);
  if (mainHermesRes === "abort") return;
  if (mainHermesRes === "dodged") {
   thaw(act); upd(); await sl(480);
   if (!P[act].alive) break;
   continue;
  }
 }
 if (dmg > 0 && !charonExec) {
  dmg = applyStoneSkin(def, dmg);
  dmg = consumeFlatShield(def, dmg);
 }
 if (P[def].shellDef > 0 && dmg > 0 && !charonExec) {
 const blocked = Math.max(1, Math.round(dmg * 0.25));
 dmg = Math.max(0, dmg - blocked);
 P[def].shellDef = 0;
 pop(def, `ПАНЦИР −25% (−${blocked})`, "#38bdf8");
 snd("shield");
 triggerSnowShieldFx(def);
 ev.push(`${P[def].name}: Панцир Черепахи поглинає 25% шкоди (−${blocked})`);
 }
 if (ariadneMap[def] && dmg > 0 && !charonExec) {
  const arM = await applyAriadneCut(def, dmg, true);
  if (arM.abort) return;
  dmg = arM.dmg;
 }
 if (charonExec) {
  dmg = Math.max(dmg, P[def].hp);
 }
 }

 if (c.t === "s" && !opp._colHex && !["d", "p", "f", "v", "z", "x", "u", "k", "b", "o", "a", "e", "q", "y", "j", "l", "D", "A", "C", "S", "P", "W", "G", "L", "E", "I", "J", "M", "O", "Q", "R", "U", "V", "X", "Y", "Z", "7", "9", "0", "α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ", "ν", "ξ", "ω", "Θ", "Ψ", "Υ", "Σ", "Χ", "Б", "Д", "Г", "П", "Ц", "Ж", "Ш", "Ю", "Ф", "Й", "И", "Ч", "Щ", "Я", "Ї", "Л", "Є", "Ґ"].includes(opp.t)) {
 const shH = applyRelicHealBonus(act, healAmt(6, c), act === steps[1].act);
 await aegisCounterFx(act, def, false);
 if (myGame !== gameId) return;
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + shH);
 recordHeal(act, shH, false);
 P[act].lastRoundAction = { kind: "other", val: 0 };
 pop(act, `+${shH} HP`, "#3fb8a8");
 ev.push(`${P[act].name} укріплює щит (+${shH} HP)`);
 }

 if (dmg > 0) {
 if (opp.t === "s") {
 if (!(await triggerReactiveUlt(def, "s"))) return;
 const counter = dmgAmt(val(opp, P[def].hp), opp);
 if (c.t === "Ж") {
  P[def].hp -= 3;
  hit(def, 3);
  pop(def, "ІСКРА −3!", "#f4a261");
  ev.push(`${P[act].name}: Іскра Гефеста пробиває край Егіди на −3 HP!`);
 }
 pop(def, "БЛОК!", "#3fb8a8");
 triggerSnowShieldFx(def);
 await aegisCounterFx(def, act, true, () => {
  P[act].hp -= counter;
  hit(act, counter);
 });
 if (myGame !== gameId) return;
 ev.push(`${P[def].name} блокує та б’є у відповідь −${counter}`);
 if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
 } else if (opp.t === "m") {
 if (!(await triggerReactiveUlt(def, "m"))) return;
 await perseusMirrorFx(act, def, () => {
 pop(def, "ВІДБИТТЯ!", "#e879f9");
 burst(def, "#e879f9");
 P[act].hp -= dmg;
 hit(act, dmg);
 });
 ev.push(`${P[def].name} дзеркалить −${dmg} назад у ${P[act].name}!`);
 if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { upd(); break; }
 } else {
 const mainIceRes = charonExec ? { taken: dmg, reflected: 0, abort: false } : await consumeIceArmor(def, dmg);
 if (mainIceRes.abort) return;
 dmg = mainIceRes.taken;
 const orbCol = c.t === "e" ? sc : c.t === "o" ? "#38bdf8" : c.t === "a" ? "#f97316" : c.t === "u" ? "#ef4444" : c.t === "f" ? "#fb923c" : c.t === "z" ? "#facc15" : c.t === "x" ? "#f43f5e" : "#6fe0cf";
 const strike = () => {
  const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
  if (STAT[sIdxD]) { STAT[sIdxD].dmg += dmg; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, dmg); }
  if ((P[act].tourIdx ?? act) === 0 && dmg > PROFILE.bestHit) { PROFILE.bestHit = dmg; saveProfile(); }
  P[def].hp -= dmg; hit(def, dmg);
 };
 if (c.t === "o") await mjolFx(act, def, strike);
 else if (c.t === "e" && suit === "spade") await spikeFx(act, def, strike);
 else if (c.t === "v") {
 let hv = val(c, P[act].hp);
 if (wk) hv = Math.round(hv * .7);
 if (half) hv = Math.round(hv / 2);
 hv = applyRelicHealBonus(act, healAmt(hv, c), act === steps[1].act);
 await satFx(act, def, strike, () => {
 vDrained = true;
 if (P[act].noHeal > 0) {
 P[act].noHeal = 0; P[act].nhAge = 0;
 pop(act, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
 upd();
 ev.push(`${P[act].name}: Кайдани Фантома спалюють вампіризм`);
 return;
 }
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 recordHeal(act, hv, false);
 pop(act, "+" + hv + " HP", "#4ade80");
 burst(act, "#4ade80"); burst(act, "#dc2626");
 upd();
 ev.push(`${P[act].name} +${hv} HP (вампіризм)`);
 });
 }
 else if (c.t === "f") await hephaestusForgeFx(act, def, strike);
 else if (c.t === "z") await thunderboltFx(act, def, strike, act === steps[0].act);
 else if (c.t === "x") await thanatosReapFx(act, def, thanatosExec, strike);
 else if (c.t === "u") await huskadFx(act, def, strike, dmg);
 else if (c.t === "k") await panFx(act, def, strike);
 else if (c.t === "b") await drumFx(act, def, strike);
 else if (c.t === "j") await fafnirFx(act, def, act === steps[1].act, strike);
 else if (c.t === "l") await shackleFx(act, def, strike);
 else if (c.t === "D") await slingShotFx(act, def, P[def].hp > 80, strike);
 else if (c.t === "A") await pitchTarFx(act, def, strike);
 else if (c.t === "C") await chaosBladeFx(act, def, dmg, strike);
 else if (c.t === "S") await sisyphusFx(act, def, strike);
 else if (c.t === "Y") {
  const h1 = Math.ceil(dmg / 2), h2 = dmg - h1;
  const hits = [h1, h2].filter(hv => hv > 0);
  const sIdxD = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
  let totalDealt = 0;
  for (let hi = 0; hi < hits.length; hi++) {
   if (myGame !== gameId || !P[act] || !P[def]) return;
   if (hi > 0 && (P[def].hp <= 0 || !P[def].alive)) break;
   const hv = hits[hi];
   strikeArrow(act, def, "#e2e8f0");
   await orb(act, def, "#e2e8f0");
   if (myGame !== gameId || !P[act] || !P[def]) return;
   P[def].hp -= hv;
   totalDealt += hv;
   hit(def, hv);
   if (hi === 0 && hits.length > 1 && P[def].hp <= 0) {
    resolveDeathOrSave(def, ev);
   }
   upd();
   await sl(140);
   if (myGame !== gameId) return;
  }
  dmg = totalDealt;
  if (STAT[sIdxD] && totalDealt > 0) {
   STAT[sIdxD].dmg += totalDealt;
   STAT[sIdxD].big = Math.max(STAT[sIdxD].big, totalDealt);
  }
  if ((P[act].tourIdx ?? act) === 0 && totalDealt > PROFILE.bestHit) {
   PROFILE.bestHit = totalDealt;
   saveProfile();
  }
 }
 else if (c.t === "P") await scorpionFx(act, def, strike);
 else if (c.t === "W") await furyWhipFx(act, def, !!P[act].tookPrevDmg, strike);
 else if (c.t === "G") await heliosChariotFx(act, def, strike);
 else if (c.t === "L") await achillesSpearFx(act, def, P[act].hp < 50, strike);
 else if (c.t === "E") await erebusCurseFx(act, def, strike);
 else if (c.t === "7") await charybdisFx(act, def, charybdisBonus, strike);
 else if (c.t === "9") {
 const otherIds = n > 2 ? P.map((p, idx) => (idx !== act && idx !== def && p.alive) ? idx : -1).filter(idx => idx >= 0) : [];
 let splashBase = 10;
 if (mimicMult !== 1) splashBase = Math.round(splashBase * mimicMult);
 if (wk) splashBase = Math.round(splashBase * .7);
 if (CUR_ARENA && CUR_ARENA.dmgMult && CUR_ARENA.dmgMult !== 1) splashBase = Math.max(1, Math.round(splashBase * CUR_ARENA.dmgMult));
 if (CUR_ARENA && CUR_ARENA.id === "astral" && c.r === ASTRAL_RARITY) splashBase = Math.max(1, Math.round(splashBase * 1.35));
 if (half) splashBase = Math.round(splashBase / 2);
 await destroyerFx(act, def, otherIds, strike, (oi) => {
  if (!P[oi] || !P[oi].alive) return;
  let sd = splashBase;
  if (P[oi].relicShield > 0 && sd > 0) {
   const abs = Math.min(P[oi].relicShield, sd);
   P[oi].relicShield -= abs; sd -= abs;
   pop(oi, `ЩИТ −${abs}`, "#38bdf8");
  }
  if (sd > 0) {
   const sIdxD = P[act].tourIdx ?? act;
   if (STAT[sIdxD]) STAT[sIdxD].dmg += sd;
   P[oi].hp -= sd;
   hit(oi, sd);
   ev.push(`${P[act].name} (уламок Дестрояра) −${sd} → ${P[oi].name}`);
   if (P[oi].hp <= 0 && resolveDeathOrSave(oi, ev)) {
    pop(oi, "ВИБУВ", "#ef4444");
    ev.push(`${P[oi].name} гине від осколків Дестрояра!`);
   }
   upd();
  }
 });
 }
 else if (c.t === "0") {
 let hv = 15;
 if (mimicMult !== 1) hv = Math.round(hv * mimicMult);
 if (wk) hv = Math.round(hv * .7);
 if (half) hv = Math.round(hv / 2);
 hv = applyRelicHealBonus(act, healAmt(hv, c), act === steps[1].act);
 await midasFx(act, def, strike, () => {
  if (!P[act] || !P[act].alive) return;
  if (P[act].revHeal > 0) {
   P[act].revHeal = 0;
   reverseHealImpact(act, hv);
   ev.push(`${P[act].name}: Прокляття Ереба обертає золото Мідаса на −${hv} HP!`);
   return;
  }
  if (P[act].noHeal > 0) {
   P[act].noHeal = 0; P[act].nhAge = 0;
   pop(act, "ЗЦІЛЕННЯ ЗАБЛОКОВАНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
   upd();
   ev.push(`${P[act].name}: Кайдани Фантома спалюють зцілення Руки Мідаса`);
   return;
  }
  P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
  recordHeal(act, hv, false);
  pop(act, "+" + hv + " HP", "#fde047");
  burst(act, "#4ade80"); burst(act, "#facc15");
  upd();
  ev.push(`${P[act].name}: Рука Мідаса +${hv} HP`);
 });
 }
 else if (c.t === "ζ") await boreasBladeFx(act, def, boreasBonus, dmg, strike);
 else if (c.t === "η") await apolloArrowFx(act, def, apolloIgnored, strike);
 else if (c.t === "θ") await moiraiBrandFx(act, def, moiraiFatal, dmg, strike);
 else if (c.t === "ι") await scyllaVortexFx(act, def, strike);
 else if (c.t === "κ") await aresWrathFx(act, def, aresEnraged, dmg, strike);
 else if (c.t === "λ") await typhonHammerFx(act, def, typhonShatter, strike, () => {
  const hadFr = !!P[def].frost;
  clearAllNegativeEffects(P[def]);
  if (hadFr) { fz[def] = false; frostShatter(def); }
  if (def === 0) renderHand();
  const sIdxD = P[act].tourIdx ?? act;
  if (STAT[sIdxD]) { STAT[sIdxD].dmg += 12; STAT[sIdxD].big = Math.max(STAT[sIdxD].big, dmg + 12); }
  if (sIdxD === 0 && (dmg + 12) > PROFILE.bestHit) { PROFILE.bestHit = dmg + 12; saveProfile(); }
  P[def].hp -= 12;
  hit(def, 12);
  ev.push(`${P[act].name}: Молот Тіфону розбиває дебафи ${P[def].name} і завдає +12 чистої шкоди!`);
  upd();
 });
 else if (c.t === "μ") await gorgonStrikeFx(act, def, strike, () => {
  if (!P[act] || !P[act].alive) return;
  P[act].hp -= 8;
  hit(act, 8);
  pop(act, "−8 ВІДДАЧА", "#a3e635");
  ev.push(`${P[act].name} отримує −8 HP токсичної віддачі від Удару Горгони`);
  if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { pop(act, "ВИБУВ", "#ef4444"); }
  upd();
 });
 else if (c.t === "ν") await fireWrathFx(act, def, fireWrathBonus, strike);
 else if (c.t === "ξ") await zeusHandFx(act, def, zeusBoosted, zeusStrippedCols, strike);
 else if (c.t === "ω") {
  const canSteal = !charonExec && P[def] && (P[def].hp - dmg) > 0 && P[def].hand.length > 0 && P[act].hand.length < 12;
  const stealIdx = canSteal ? await syncRng(act, "charon", P[def].hand.length) : 0;
  if (myGame !== gameId) return;
  await charonWrathFx(act, def, charonExec, strike, () => {
   if (!P[def] || P[def].hp <= 0 || !P[def].hand.length || P[act].hand.length >= 12) return null;
   const safeIdx = Math.max(0, Math.min(P[def].hand.length - 1, stealIdx));
   const stolen = P[def].hand.splice(safeIdx, 1)[0];
   stolen.pz = 0;
   P[act].hand.push(stolen);
   ev.push(`${P[act].name}: Кара Харона забирає «${cardName(stolen)}» з руки ${P[def].name}!`);
   upd();
   return stolen;
  });
 }
 else if (c.t === "Ф") await phoenixAshFx(act, def, phoenixBoost, strike);
 else if (c.t === "Й") await gorgonBloodFx(act, def, gorgonDet, () => {
  if (gorgonDet > 0) {
   P[def].fx = (P[def].fx || []).filter(f => f.t !== "p" && f.t !== "bld");
   ev.push(`${P[act].name}: Кров Горгони детонує отруту/кровотечу ${P[def].name} на +${gorgonDet} шкоди (×2)!`);
  }
  strike();
  upd();
 });
 else if (c.t === "И") await nemesisWrathFx(act, def, nemBonus, strike);
 else if (c.t === "Ч") await fateDiceFx(act, def, diceD1, diceD2, diceDouble, strike, () => {
  if (!P[act] || !P[act].alive) return;
  const dhv = applyRelicHealBonus(act, healAmt(6, c), act === steps[1].act);
  if (P[act].revHeal > 0) {
   P[act].revHeal = 0;
   reverseHealImpact(act, dhv);
   ev.push(`${P[act].name}: Прокляття Ереба обертає дубль Кісток Долі на −${dhv} HP!`);
  } else if (P[act].noHeal > 0) {
   P[act].noHeal = 0; P[act].nhAge = 0;
   pop(act, "ЗЦІЛЕННЯ СПАЛЕНО!", "#5eead4"); snd("shatter");
  } else {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + dhv);
   recordHeal(act, dhv, false);
   pop(act, `+${dhv} HP (ДУБЛЬ!)`, "#4ade80");
   burst(act, "#4ade80"); snd("heal");
   ev.push(`${P[act].name}: Дубль Кісток Долі (${diceD1}:${diceD2}) відновлює +${dhv} HP!`);
  }
  upd();
 });
 else if (c.t === "Щ") await minosJudgeFx(act, def, minosBonus, strike);
 else if (c.t === "Я") await troyAshFx(act, def, troyBonus, strike);
 else if (c.t === "Ї") await athenaSpearFx(act, def, strike);
 else if (c.t === "Л") await daedalusMazeFx(act, def, strike);
 else if (c.t === "Є") await pandoraBoxFx(act, def, pandoraEffects, strike);
 else if (c.t === "Ґ") await heliosBeamFx(act, def, c.heliosStacks || 0, strike);
 else if (c.t === "a") await agneyastraFx(act, def, strike);
 else if (c.t === "q") await medusaEyeFx(act, def, strike);
 else if (c.t === "y") await iceNeedleFx(act, def, strike);
 else if (c.t === "Z") await piercerFx(act, def, piercerBrokeAegis, strike);
 else if (c.t === "Ц") await cerberusBiteFx(act, def, strike);
 else if (c.t === "Ж") await hephaestusSparkFx(act, def, sparkHitShield, strike);
 else if (c.t === "Ш") await poseidonWaveFx(act, def, strike);
 else if (c.t === "Ю") await boreasWindFx(act, def, strike);
 else if (c.t === "d" && c.r === 2) await tridentVortexFx(act, def, strike);
 else if (c.t === "d" && c.r === 3) await aresSickleFx(act, def, strike);
 else if (c.t === "d" && c.r === 4) await titanSwordFx(act, def, strike);
 else { strikeArrow(act, def, c._colHex ? "#fb7185" : orbCol); await orb(act, def, c._colHex ? "#fb7185" : orbCol); strike(); }
 ev.push(`${P[act].name} (${c._colHex ? "" + cardName(c) : cardName(c)}) −${dmg}${half ? " (лід)" : ""} → ${P[def].name}`);
 if (hasRelic(act, "blade_nosferatu") && dmg > 0 && P[act].alive) {
   const nosfH = Math.max(1, Math.round(dmg * 0.15));
   if (P[act].revHeal > 0) {
     P[act].revHeal = 0;
     await reverseHealImpact(act, nosfH);
     ev.push(`${P[act].name}: Прокляття Ереба обертає вампіризм Носферату на −${nosfH} HP!`);
   } else if (P[act].noHeal > 0) {
     P[act].noHeal = 0; P[act].nhAge = 0;
     pop(act, "ВАМПІРИЗМ СПАЛЕНО!", "#5eead4");
   } else {
     P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + nosfH);
     recordHeal(act, nosfH, false);
     pop(act, `+${nosfH} HP (НОСФЕРАТУ)`, "#fb7185");
     burst(act, "#e11d48");
     ev.push(`${P[act].name}: Клинок Носферату +${nosfH} HP`);
   }
   upd();
 }
 if (CUR_ARENA && CUR_ARENA.vampPct && dmg > 0 && P[act].alive) {
 const vampH = Math.max(1, Math.round(dmg * CUR_ARENA.vampPct));
 if (P[act].revHeal > 0) {
 P[act].revHeal = 0;
 await reverseHealImpact(act, vampH);
 ev.push(`${P[act].name}: Прокляття Ереба обертає вампіризм на −${vampH} HP!`);
 } else if (P[act].noHeal > 0) {
 P[act].noHeal = 0; P[act].nhAge = 0;
 pop(act, "ВАМПІРИЗМ СПАЛЕНО!", "#5eead4"); burst(act, "#2dd4bf"); snd("shatter");
 } else {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + vampH);
 recordHeal(act, vampH, false);
 pop(act, `+${vampH} HP`, "#fb7185");
 burst(act, "#e11d48"); snd("heal");
 ev.push(`${P[act].name}: Спрага Колізею +${vampH} HP (вампіризм 25%)`);
 }
 upd();
 }

 if (c.t === "f") {
  if (P[def].hp > 0) {
   if (P[def].burnImmune > 0) {
    pop(def, "ІМУНІТЕТ ДО ГОРІННЯ!", "#fb923c"); burst(def, "#fb923c"); snd("shield");
    ev.push(`${P[def].name}: Кров Саламандри блокує «Горіння» Гефеста!`);
   } else {
    const fDur = 2 + durBonus();
    P[def].fx.push({ t: "b", v: 7, left: fDur, wait: 0 });
    pop(def, `ГОРІННЯ −7×${fDur}`, "#fb923c"); burst(def, "#ea580c"); burst(def, "#fde047"); snd("thunder");
    ev.push(`${P[act].name}: кузня Гефеста підпалює ${P[def].name} (−7 HP × ${fDur} раунди)!`);
   }
  }
  if (P[act].alive) {
   P[act].forgeBuff = 1;
   pop(act, "РОЗЖАРЕНА ЗБРОЯ +25%!", "#fb923c"); burst(act, "#f97316");
   if ((P[act].tourIdx ?? act) === 0) renderHand();
   ev.push(`${P[act].name} отримує баф «Розжарена зброя» (+25% до наступної карти шкоди)!`);
  }
  upd();
 }
 if ((c.t === "a" || c.t === "G") && P[def].hp > 0) {
  if (P[def].burnImmune > 0) {
   pop(def, "ІМУНІТЕТ ДО ГОРІННЯ!", "#fb923c"); burst(def, "#fb923c"); snd("shield");
   ev.push(`${P[def].name}: Кров Саламандри блокує «Горіння»!`);
  } else {
   P[def].fx.push({ t: "b", v: 15, left: 1, wait: 1 }); // шкода — наприкінці НАСТУПНОГО кола
   pop(def, "ПІДПАЛЕНО", "#f97316"); burst(def, "#ea580c"); burst(def, "#fde047"); snd("thunder"); upd();
  }
 }
 if (c.t === "P" && P[def].hp > 0) {
 const isBas = hasRelic(act, "fang_basilisk");
 const pDur = 2 + durBonus() + (isBas ? 1 : 0);
 P[def].fx.push({ t: "p", v: 4, left: pDur, uncurable: isBas });
 pop(def, `ОТРУТА −4×${pDur}`, "#8bd35a"); burst(def, "#8bd35a"); snd("poison"); upd();
 }
 if (c.t === "Ц" && P[def].hp > 0) {
 const bDur = 2 + durBonus();
 P[def].fx.push({ t: "bld", v: 4, left: bDur });
 pop(def, `КРОВОТЕЧА −4×${bDur}`, "#e11d48"); burst(def, "#e11d48");
 ev.push(`${P[act].name}: Укус Цербера викликає кровотечу у ${P[def].name} (−4×${bDur})`);
 upd();
 }
 if (c.t === "S" && !P[act].sisReturned && P[act].alive) {
 P[act].sisReturned = true;
 P[act].hand.push({ t: "S", r: 0, sisUp: true });
 pop(act, "ПОВЕРНЕННЯ (13)!", "#fde047"); burst(act, "#fde047");
 ev.push(`${P[act].name}: Камінь Сизифа повертається в руку посиленим (−13 HP)!`);
 if (act === 0) renderHand();
 upd();
 }
 if (c.t === "Ш" && P[def].hp > 0) {
 let stripped = "";
 if (P[def].iceArmor > 0) { P[def].iceArmor = 0; stripped = "Крижаний панцир"; }
 else if (P[def].hermesShadow > 0) { P[def].hermesShadow = 0; stripped = "Тінь Гермеса"; }
 else if (P[def].forgeBuff > 0) { P[def].forgeBuff = 0; stripped = "Розжарена зброя"; }
 else if (P[def].stoneSkinRounds > 0) { P[def].stoneSkinRounds = 0; stripped = "Кам'яна шкіра"; }
 else if (P[def].dragonBloodActive > 0) { P[def].dragonBloodActive = 0; stripped = "Драконяча кров"; }
 else if (P[def].valkyrieBuff > 0) { P[def].valkyrieBuff = 0; stripped = "Благословення Валькірії"; }
 else if (P[def].shellDef > 0) { P[def].shellDef = 0; stripped = "Панцир Черепахи"; }
 else if (P[def].thorn > 0) { P[def].thorn = 0; stripped = "Шипи"; }
 else if ((P[def].relicShield || 0) + (P[def].tempShield || 0) > 0) { P[def].relicShield = 0; P[def].tempShield = 0; stripped = "Щит"; }
 else if ((P[def].fx || []).some(f => f.t === "g" && !f.blad)) {
  const idxG = P[def].fx.findIndex(f => f.t === "g" && !f.blad);
  if (idxG >= 0) P[def].fx.splice(idxG, 1);
  stripped = "Відновлення";
 }
 else if (P[def].burnImmune > 0) { P[def].burnImmune = 0; stripped = "Імунітет до горіння"; }
 else if (P[def].fortuneBonus > 0) { P[def].fortuneBonus = 0; P[def].fortuneKeep = 0; stripped = "Благословення Фортуни"; }
 else if (P[def].lifeRoot > 0) { P[def].lifeRoot = 0; stripped = "Коріння Життя"; }
 if (stripped) {
  pop(def, "ЗНЯТО БАФ!", "#2dd4bf"); burst(def, "#2dd4bf"); snd("shatter");
  ev.push(`${P[act].name}: Хвиля Посейдона змиває «${stripped}» з ${P[def].name}!`);
  upd();
 }
 }
 if (c.t === "Ю" && P[def].hp > 0) {
 P[def].boreasCut = 1;
 pop(def, "БОРЕЙ −30% ХІЛУ", "#7dd3fc"); burst(def, "#7dd3fc");
 ev.push(`${P[act].name}: Вітер Борея ріже лікування ${P[def].name} на 30% у цьому раунді!`);
 upd();
 }
 if (c.t === "E" && P[def].hp > 0) {
 P[def].revHeal = 1;
 upd();
 }
 if (c.t === "e" && suit === "club") { pop(def, "−20 HP ТРЕФА", "#34d399"); burst(def, "#10b981"); }
 if (P[def].thorn > 0 && P[def].hp > 0 && dmg > 0) {
 const rf = Math.round(dmg * .35); P[def].thorn--;
 pop(def, "ШИПИ", "#e11d48"); await needlesFx(def, act);
 P[act].hp -= rf; hit(act, rf); pop(act, "−" + rf + " HP", "#ef4444"); ev.push(`${P[def].name}: шипи повертають −${rf}`);
 if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) { pop(act, "ВИБУВ", "#ef4444"); upd(); break; }
 upd();
 }
 if (c.t === "z" && P[def].hp > 0) {
 stunned[def] = true;
 pop(def, "ШОК!", "#facc15");
 }
 if (c.t === "q" && P[def].hp > 0) {
 const free = P[def].hand.map((x, ii) => ii).filter(ii => !(P[def].hand[ii].pz > 0));
 if (free.length >= 2) {
 const freePos = await syncRng(act, "medusa", free.length);
 if (myGame !== gameId) return;
 const idx = free[freePos], tc = P[def].hand[idx];
 tc.pz = 2;
 pop(def, "СКАМ'ЯНІННЯ", "#34d399"); burst(def, "#34d399"); snd("shatter");
 ev.push(`${P[act].name}: Око Медузи скам'янює «${cardName(tc)}» в руці ${P[def].name} на 2 кола`);
 if (def === 0) renderHand();
 } else {
 ev.push(`${P[act].name}: Око Медузи — у ${P[def].name} лишилась би без жодної карти, тож ефект не спрацював`);
 }
 }
 if (c.t === "l" && P[def].hp > 0) {
 P[def].noHeal = 1; P[def].nhAge = 0;
 ev.push(`${P[act].name}: Кайдани Фантома блокують наступне зцілення ${P[def].name}!`);
 upd();
 }
 if (c.t === "y" && P[def].hp > 0) {
 P[def].atkDebuff = (P[def].atkDebuff || 0) + 5;
 pop(def, "−5 НА АТАЦІ", "#7dd3fc"); burst(def, "#7dd3fc");
 ev.push(`${P[act].name}: Крижана голка послаблює наступну атаку ${P[def].name} на 5`);
 }
 if (c.t === "A" && P[def].hp > 0) {
 P[def].slow = 1;
 ev.push(`${P[act].name}: Смола Аїда уповільнює ${P[def].name} — наступна дія втрачає пріоритет!`);
 upd();
 }
 if (c.t === "ι" && P[def].hp > 0) {
 P[def].disorient = 1; P[def].dsAge = 0;
 ev.push(`${P[act].name}: Вихор Скілли накладає Дезорієнтацію на ${P[def].name} (наступний хіл −50%)!`);
 upd();
 }
 if (c.t === "μ" && P[def].hp > 0) {
 const isBas = hasRelic(act, "fang_basilisk");
 const gDur = 2 + durBonus() + (isBas ? 1 : 0);
 P[def].fx.push({ t: "p", v: 15, left: gDur, uncurable: isBas });
 pop(def, `ОТРУТА −15×${gDur}`, "#8bd35a"); burst(def, "#8bd35a"); snd("poison");
 ev.push(`${P[act].name}: Удар Горгони отруює ${P[def].name} (−15×${gDur})`);
 upd();
 }
 if (c.t === "Ї" && P[def].hp > 0 && (P[def].hand || []).length > 0) {
 const actorId = isOnline() ? (P[act].netSeat ?? act) : (P[act].tourIdx ?? act);
 const availIdx = P[def].hand.map((_, ii) => ii);
 const pickedNames = [];
 const revCount = Math.min(2, availIdx.length);
 for (let rk = 0; rk < revCount; rk++) {
  const rPos = await syncRng(act, "athena" + rk, availIdx.length);
  if (myGame !== gameId) return;
  const hIdx = availIdx.splice(rPos, 1)[0];
  const rc = P[def].hand[hIdx];
  if (rc) {
   rc._reconBy = actorId;
   rc._reconTTL = 2;
   pickedNames.push(cardName(rc));
  }
 }
 if (pickedNames.length) {
  pop(def, "ОКО АФІНИ: РОЗВІДКА!", "#38bdf8");
  ev.push((P[act].tourIdx ?? act) === 0
   ? `${P[act].name}: Спис Афіни відкриває карти ${P[def].name}: ${pickedNames.join(", ")}!`
   : `${P[act].name}: Спис Афіни розвідує ${pickedNames.length} карти в руці ${P[def].name}!`);
  upd();
 }
 }
 if (c.t === "Л" && P[def].hp > 0) {
 P[def].labyrinth = 1;
 pop(def, "ЛАБІРИНТ ДЕДАЛА!", "#fbbf24");
 burst(def, "#f59e0b");
 ev.push(`${P[act].name}: Лабіринт Дедала дезорієнтує ${P[def].name} — наступний хід буде наосліп!`);
 upd();
 }
 if (c.t === "Є" && pandoraEffects.length) {
 const pSummary = [];
 for (const pEff of pandoraEffects) {
  if (pEff === "poison" && P[def].hp > 0) {
   const isBas = hasRelic(act, "fang_basilisk");
   const pDur = 2 + durBonus() + (isBas ? 1 : 0);
   P[def].fx.push({ t: "p", v: 4, left: pDur, uncurable: isBas });
   pop(def, `ОТРУТА 4×${pDur}`, "#a3e635");
   pSummary.push(`Отрута 4×${pDur}`);
  } else if (pEff === "burn" && P[def].hp > 0) {
   if (P[def].burnImmune > 0) {
    pop(def, "ІМУНІТЕТ ДО ГОРІННЯ!", "#fb923c");
   } else {
    const bDur = 2 + durBonus();
    P[def].fx.push({ t: "b", v: 4, left: bDur, wait: 0 });
    pop(def, `ГОРІННЯ 4×${bDur}`, "#fb923c");
    pSummary.push(`Горіння 4×${bDur}`);
   }
  } else if (pEff === "freeze" && P[def].hp > 0) {
   P[def].frost = 1;
   if (act === steps[0].act) fz[def] = true;
   pop(def, "ЗАМОРОЗКА!", "#7dd3fc");
   burst(def, "#7dd3fc");
   pSummary.push("Заморозка");
  } else if (pEff === "vamp" && P[act].alive && dmg > 0) {
   const vh = applyRelicHealBonus(act, healAmt(Math.max(1, Math.round(dmg * 0.35)), c), act === steps[1].act);
   if (P[act].revHeal > 0) {
    P[act].revHeal = 0;
    await reverseHealImpact(act, vh);
   } else if (P[act].noHeal > 0) {
    P[act].noHeal = 0; P[act].nhAge = 0;
    pop(act, "ВАМПІРИЗМ СПАЛЕНО!", "#5eead4");
   } else {
    P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + vh);
    recordHeal(act, vh, false);
    pop(act, `+${vh} HP (ВАМП)`, "#f43f5e");
    burst(act, "#4ade80");
    pSummary.push(`Вампіризм +${vh} HP`);
   }
  } else if (pEff === "purge" && P[def].hp > 0) {
   let purged = false;
   if (P[def].iceArmor > 0) { P[def].iceArmor = 0; purged = true; }
   if (P[def].hermesShadow > 0) { P[def].hermesShadow = 0; purged = true; }
   if (P[def].forgeBuff > 0) { P[def].forgeBuff = 0; purged = true; }
   if (P[def].stoneSkinRounds > 0) { P[def].stoneSkinRounds = 0; purged = true; }
   if (P[def].dragonBloodActive > 0) { P[def].dragonBloodActive = 0; purged = true; }
   if (P[def].valkyrieBuff > 0) { P[def].valkyrieBuff = 0; purged = true; }
   if (P[def].shellDef > 0) { P[def].shellDef = 0; purged = true; }
   if (P[def].thorn > 0) { P[def].thorn = 0; purged = true; }
   if ((P[def].relicShield || 0) + (P[def].tempShield || 0) > 0) { P[def].relicShield = 0; P[def].tempShield = 0; purged = true; }
   if (P[def].burnImmune > 0) { P[def].burnImmune = 0; purged = true; }
   if (P[def].lifeRoot > 0) { P[def].lifeRoot = 0; purged = true; }
   if (P[def].fortuneBonus > 0) { P[def].fortuneBonus = 0; P[def].fortuneKeep = 0; purged = true; }
   const beforeG = (P[def].fx || []).length;
   P[def].fx = (P[def].fx || []).filter(f => f.t !== "g");
   if (P[def].fx.length < beforeG) purged = true;
   if (purged) { pop(def, "БАФИ ЗНЯТО!", "#c084fc"); burst(def, "#c084fc"); }
   pSummary.push(purged ? "Очищення бафів" : "Очищення (пусто)");
  }
 }
 if (pSummary.length) ev.push(`${P[act].name}: Хаос Пандори — ${pSummary.join(" · ")}!`);
 upd();
 }
 if (mainIceRes.reflected > 0) await triggerIceReflect(act, def, mainIceRes.reflected);
 if (mainHermesRes === "consolation") await applyHermesConsolation(def);
 if (P[act].hp <= 0 && resolveDeathOrSave(act, ev)) {
 upd();
 break;
 }

 if (P[def].hp <= 0 && resolveDeathOrSave(def, ev)) {
 if (c.t === "x" && P[act].alive) {
  const txH = applyRelicHealBonus(act, healAmt(15, c), act === steps[1].act);
  if (P[act].revHeal > 0) {
   P[act].revHeal = 0;
   await reverseHealImpact(act, txH);
   ev.push(`${P[act].name}: Прокляття Ереба обертає бонус страти Танатоса на −${txH} HP!`);
  } else if (P[act].noHeal > 0) {
   P[act].noHeal = 0; P[act].nhAge = 0;
   pop(act, "ЗЦІЛЕННЯ СПАЛЕНО!", "#5eead4"); snd("shatter");
  } else {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + txH);
   recordHeal(act, txH, false);
   pop(act, `+${txH} HP (ЖНИВА!)`, "#4ade80");
   burst(act, "#4ade80"); snd("heal");
   ev.push(`${P[act].name}: Танатос добиває ${P[def].name} і відновлює +${txH} HP!`);
  }
 }
 pop(def, "ВИБУВ", "#ef4444");
 ev.push(`${P[def].name} гине до свого ходу!`);
 upd();
 break;
 }
 }
 }

 // Прокляття Ереба: наступне зцілення гравця завдає йому шкоди замість лікування
 if (!c._colHex && P[act].revHeal > 0 && (HEAL_CARDS.includes(c.t) || (c.t === "e" && suit === "heart") || (c.t === "v" && !vDrained))) {
 const wasFirstH = !P[act].healedInMatch;
 P[act].healedInMatch = true;
 P[act].revHeal = 0;
 let revDmg = val(c, P[act].hp);
 if (c.t === "F" && !hasAnyDebuff(P[act])) revDmg += 5;
 if (c.t === "H" && P[act].hp < 40) revDmg += 8;
 if (c.t === "6" && P[act].hp < 30) revDmg += 7;
 if (c.t === "τ" && wasFirstH) revDmg += 6;
 if (c.t === "υ" && P[act].hp < P[def].hp) revDmg += 7;
 if (c.t === "φ" && (P[def].lastHeal || 0) > 0) revDmg += Math.min(10, Math.round(P[def].lastHeal * 0.25));
 if (c.t === "Γ" && P[act].attackedThisRound) revDmg += 8;
 if (c.t === "Φ" && (P[act].fx || []).some(f => f.t === "b")) revDmg += 10;
 if (c.t === "б" && (P[act].lastRoundDmgTaken || 0) > 0) revDmg += 4;
 if (c.t === "ж") revDmg += (P[act].healsPlayedCount || 0) * 2;
 if (c.t === "л" && P[act].hp < 35) revDmg += 10;
 if (c.t === "e") revDmg = 30;
 if (c.t === "g" || c.t === "B") revDmg = 20;
 revDmg = Math.round(revDmg * mimicMult * (wk ? 0.7 : 1));
 await reverseHealImpact(act, revDmg);
 ev.push(`${P[act].name}: Прокляття Ереба обертає «${cardName(c)}» на −${revDmg} HP!`);
 thaw(act); upd(); await sl(450);
 continue;
 }
 // Якщо гравець скутий Кайданами Фантома — будь-яке його лікування згорає
 if (!c._colHex && P[act].noHeal > 0 && (HEAL_CARDS.includes(c.t) || (c.t === "e" && suit === "heart") || (c.t === "v" && !vDrained))) {
 P[act].healedInMatch = true;
 P[act].noHeal = 0; P[act].nhAge = 0;
 await burnHealCardFx(act, c);
 ev.push(`${P[act].name}: Кайдани Фантома спалюють бірюзовим полум'ям «${cardName(c)}»!`);
 thaw(act); upd(); await sl(450);
 continue;
 }
 const hadDragonBlood = !c._colHex && (P[act].dragonBloodActive || 0) > 0 && HEAL_CARDS.includes(c.t) && c.t !== "ф" && c.t !== "g";
 let dragonEchoBase = 0;
 let dragonEchoShield = 0;
 const applyDisorientHeal = (pIdx, baseHv) => {
 P[pIdx].healedInMatch = true;
 P[pIdx].healedCardThisRound = true;
 if (!c._colHex && HEAL_CARDS.includes(c.t)) P[pIdx].healsPlayedCount = (P[pIdx].healsPlayedCount || 0) + 1;
 let finalHv = baseHv;
 if (P[pIdx].fortuneBonus > 0) {
  finalHv += P[pIdx].fortuneBonus;
  P[pIdx].fortuneBonus = 0; P[pIdx].fortuneKeep = 0;
  pop(pIdx, "+15 ФОРТУНА!", "#facc15");
 }
 if (P[pIdx].eternalYouthBonus > 0) {
  finalHv = Math.ceil(finalHv * 1.25);
 }
 if (P[pIdx].boreasCut > 0) {
  finalHv = Math.max(1, Math.round(finalHv * 0.7));
  pop(pIdx, "БОРЕЙ −30%", "#7dd3fc");
  ev.push(`${P[pIdx].name}: Вітер Борея зменшує лікування на 30% (+${finalHv} HP)`);
 }
 if (P[pIdx].disorient > 0) {
  P[pIdx].disorient = 0; P[pIdx].dsAge = 0;
  finalHv = Math.max(1, Math.round(finalHv * 0.5));
  pop(pIdx, "ДЕЗОРІЄНТАЦІЯ −50%", "#c084fc");
  ev.push(`${P[pIdx].name}: Дезорієнтація зменшує лікування вдвічі (+${finalHv} HP)`);
 }
 recordHeal(pIdx, finalHv, true);
 P[pIdx].lastRoundAction = { kind: "heal", val: finalHv };
 if (hadDragonBlood && pIdx === act) dragonEchoBase = finalHv;
 return finalHv;
 };
 if (!c._colHex && c.t === "F" && P[act].alive) {
 const noDebuff = !hasAnyDebuff(P[act]);
 let hv = val(c, P[act].hp) + (noDebuff ? 5 : 0);
 hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(hv * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
 await asclepiusFx(act, noDebuff, () => {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 pop(act, noDebuff ? `+${hv} HP` : `+${hv} HP`, noDebuff ? "#fde047" : "#4ade80");
 upd();
 });
 ev.push(`${P[act].name}: Фіал Асклепія +${hv} HP${noDebuff ? " (без дебафів!)" : ""}`);
 }
 if (!c._colHex && c.t === "T" && P[act].alive) {
 let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
 await turtleFx(act, () => {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 P[act].shellDef = 1;
 pop(act, `+${hv} HP`, "#4ade80");
 pop(act, "${UI_IC.shield} −25% ШКОДИ", "#38bdf8");
 upd();
 });
 ev.push(`${P[act].name}: Панцир Черепахи +${hv} HP та синій панцир (−25% шкоди від наступної атаки)`);
 }
 if (!c._colHex && c.t === "8" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const regV = healAmt(8, c);
  const dDur = 2 + durBonus();
  await dionysusVineFx(act, def, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].fx.push({ t: "g", v: regV, left: dDur });
   if (P[def].alive) {
    P[def].atkDebuff = (P[def].atkDebuff || 0) + 5;
   }
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, `+${regV}×${dDur}`, "#c084fc");
   if (P[def].alive) pop(def, "−5 НА АТАЦІ", "#c084fc");
   upd();
  });
  ev.push(`${P[act].name}: Лоза Діоніса +${hv} HP, реген +${regV}×${dDur} та −5 до наступної атаки ${P[def].name}`);
 }
 if (!c._colHex && c.t === "B" && P[act].alive) {
 let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
 const regV = healAmt(10, c);
 const bDur = 2 + durBonus();
 await hebeCupFx(act, () => {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 P[act].fx.push({ t: "g", v: regV, left: bDur });
 pop(act, `+${hv} HP`, "#4ade80");
 pop(act, `+${regV}×${bDur}`, "#fde047");
 upd();
 });
 ev.push(`${P[act].name}: Чаша Геби +${hv} HP та регенерація +${regV} на ${bDur} кола`);
 }
 if (!c._colHex && c.t === "K" && P[act].alive) {
 let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
 const atkCards = P[act].hand.map((x, idx) => idx).filter(idx => "dfvzxukboaqyjlDACSPWGLIJMOQRUVXYZ790αβγδεζηθικλμνξωΧБДГПЦЖШЮФЙИЧЩЯЇЛЄҐ".includes(P[act].hand[idx].t));
 const atkPos = atkCards.length ? await syncRng(act, "titan", atkCards.length) : -1;
 if (myGame !== gameId) return;
 const pickIdx = atkPos >= 0 ? atkCards[atkPos] : -1;
 if (pickIdx >= 0) P[act].hand[pickIdx].b = (P[act].hand[pickIdx].b || 0) + 8;
 await titanBloodFx(act, pickIdx, () => {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 pop(act, `+${hv} HP`, "#4ade80");
 upd();
 });
 ev.push(`${P[act].name}: Кров Титана +${hv} HP${pickIdx >= 0 ? ` та +8 до «${cardName(P[act].hand[pickIdx])}»` : ""}`);
 }
 if (!c._colHex && c.t === "n" && P[act].alive) {
 await sunFx(act, () => {
 const hadFrost = !!P[act].frost || (P[act].specFreeze || 0) > 0;
 clearAllNegativeEffects(P[act]);
 if (hadFrost) { fz[act] = false; sfz[act] = false; frostShatter(act); }
 if (act === 0) renderHand();
 upd();
 }, () => {
 let sunH = applyRelicHealBonus(act, healAmt(40, c), act === steps[1].act);
 if (P[act].eternalYouthBonus > 0) sunH = Math.ceil(sunH * 1.25);
 P[act].healsPlayedCount = (P[act].healsPlayedCount || 0) + 1;
 recordHeal(act, sunH, true);
 P[act].lastRoundAction = { kind: "heal", val: sunH };
 if (hadDragonBlood) dragonEchoBase = sunH;
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + sunH);
 pop(act, `+${sunH} HP`, "#4ade80"); burst(act, "#4ade80"); snd("heal");
 upd();
 });
 ev.push(`${P[act].name}: Благословення Ра +${P[act].lastRoundAction ? P[act].lastRoundAction.val : healAmt(40)} HP, усі негативні ефекти спалено`);
 }
 if (!c._colHex && c.t === "t" && P[act].alive) {
 await thornFx(act);
 const thH = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(30 * (wk ? .7 : 1)), c), act === steps[1].act));
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + thH); P[act].thorn = 2;
 pop(act, `+${thH}`, "#4ade80"); pop(act, "ШИПИ 35%", "#fb7185"); snd("heal"); upd();
 ev.push(`${P[act].name}: Шип рози +30 HP, бар'єр шипів`);
 }
 if (c.t === "e" && P[act].alive) {
 if (suit === "heart") {
 const prH = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(30 * (wk ? .7 : 1)), c), act === steps[1].act));
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + prH);
 const C = seatC(act); sparkBurst(C.x, C.y, ["#e11d48", "#4ade80", "#fb7185"], 20, 80);
 pop(act, `+${prH} HP`, "#4ade80"); burst(act, "#e11d48"); snd("heal");
 if (P[def].alive) { await orb(act, def, "#e11d48"); P[def].weak = true; pop(def, "ВЗЯТКА −30%", "#fb7185"); burst(def, "#e11d48"); }
 }
 if (suit === "diamond") {
 P[act].hand.forEach(x => { if ("dfvzxukboaqyjlDACSPWGLIJMOQRUVXYZ790αβγδεζηθικλμνξωΧБДГПЦЖШЮФЙИЧЩЯЇЛЄҐ".includes(x.t)) x.b = (x.b || 0) + 10; });
 const C = seatC(act); sparkBurst(C.x, C.y, ["#fbbf24", "#fde047", "#fff"], 30, 110);
 pop(act, "+10 АТАКА", "#fbbf24"); burst(act, "#fbbf24"); snd("heal");
 }
 if (suit === "club" && P[def].alive && P[def].hand.length) {
 const clubIdx = await syncRng(act, "club", P[def].hand.length);
 if (myGame !== gameId) return;
 const dc = P[def].hand.splice(clubIdx, 1)[0];
 ashFx(def, cardName(dc));
 }
 upd();
 }
 if (!c._colHex && c.t === "r" && P[act].alive) {
 await bloodFx(act);
 bell();
 const blH = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(30, c), act === steps[1].act)), blReg = applyRelicHealBonus(act, healAmt(10, c), false);
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + blH);
 P[act].fx.push({ t: "g", v: blReg, left: 999, blad: true });
 pop(act, `+${blH}`, "#ef4444"); snd("heal");
 ev.push(`${P[act].name}: Блад +${blH} HP, далі +${blReg} щокола до кінця гри`);
 }
 if (!c._colHex && c.t === "H" && P[act].hp > 0) {
 const isTide = P[act].hp < 40;
 let hv = val(c, P[act].hp) + (isTide ? 8 : 0);
 hv = Math.round(hv * mimicMult);
 if (wk) hv = Math.round(hv * .7);
 hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(hv, c), act === steps[1].act));
 await waveSurfFx(act, isTide, () => {
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 pop(act, isTide ? `+${hv} ПРИПЛИВ!` : `+${hv} HP`, isTide ? "#38bdf8" : "#4ade80");
 burst(act, "#38bdf8");
 upd();
 });
 ev.push(`${P[act].name} (Хвиля прибою) +${hv} HP${isTide ? " (приплив)" : ""}`);
 }

 if (!c._colHex && c.t === "τ" && P[act].alive) {
  const isFirstHeal = !P[act].healedInMatch;
  let rawV = val(c, P[act].hp) + (isFirstHeal ? 6 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await springKeyFx(act, isFirstHeal, hv, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, isFirstHeal ? `+${hv} HP (+6 ПЕРШИЙ!)` : `+${hv} HP`, isFirstHeal ? "#7dd3fc" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Ключ Джерела +${hv} HP${isFirstHeal ? " (перший хіл у бою!)" : ""}`);
 }
 if (!c._colHex && c.t === "υ" && P[act].alive) {
  const isBehind = P[def] && P[act].hp < P[def].hp;
  let rawV = val(c, P[act].hp) + (isBehind ? 7 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await zephyrWingsFx(act, isBehind, hv, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, isBehind ? `+${hv} HP (ЗЕФІР +7!)` : `+${hv} HP`, isBehind ? "#bae6fd" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Крила Зефіра +${hv} HP${isBehind ? " (менше HP за ворога!)" : ""}`);
 }
 if (!c._colHex && c.t === "φ" && P[act].alive) {
  const foeLast = (P[def] && P[def].lastHeal > 0) ? P[def].lastHeal : 0;
  const copyBonus = foeLast > 0 ? Math.min(10, Math.round(foeLast * 0.25)) : 0;
  let rawV = val(c, P[act].hp) + copyBonus;
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await nyxMirrorFx(act, copyBonus, hv, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, copyBonus > 0 ? `+${hv} HP (КОПІЯ +${copyBonus})` : `+${hv} HP`, copyBonus > 0 ? "#e879f9" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Дзеркало Нікти +${hv} HP${copyBonus > 0 ? ` (+${copyBonus} з останнього хілу ${P[def].name})` : ""}`);
 }
 if (!c._colHex && c.t === "χ" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const regV = healAmt(6, c);
  const hDur = 2 + durBonus();
  await hestiaSparkFx(act, hv, regV, hDur, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].fx.push({ t: "g", v: regV, left: hDur, hestia: true });
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, `ВОГНИЩЕ +${regV}×${hDur}`, "#fbbf24");
   upd();
  });
  ev.push(`${P[act].name}: Іскра Гестії +${hv} HP та вогнище +${regV}×${hDur} (не лікує при Горінні)`);
 }
 if (!c._colHex && c.t === "ψ" && P[act].alive) {
  const canCleanse = P[act].hp <= 45;
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  let cleansed = null;
  await persephoneFlowerFx(act, canCleanse && hasAnyDebuff(P[act]), () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   if (canCleanse) cleansed = cleanseOneDebuff(act, fz);
   pop(act, `+${hv} HP`, "#4ade80");
   if (cleansed) pop(act, "ЗНЯТО ДЕБАФ!", "#e879f9");
   upd();
  });
  ev.push(`${P[act].name}: Квітка Персефони +${hv} HP${cleansed ? " та знято 1 негативний ефект!" : ""}`);
 }
 if (!c._colHex && c.t === "Γ" && P[act].alive) {
  const hasEcho = !!P[act].attackedThisRound;
  let rawV = val(c, P[act].hp) + (hasEcho ? 8 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await arcadiaEchoFx(act, hasEcho, hv, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, hasEcho ? `+${hv} HP (ЕХО +8!)` : `+${hv} HP`, hasEcho ? "#d8b4fe" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Ехо Аркадії +${hv} HP${hasEcho ? " (бонус після атаки цього кола!)" : ""}`);
 }
 if (!c._colHex && c.t === "Δ" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const drainDmg = Math.max(1, Math.round(8 * mimicMult));
  await sacrificialCupFx(act, def, hv, drainDmg, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   if (P[def] && P[def].alive) {
    P[def].fx.push({ t: "sc", v: drainDmg, left: 1, src: act });
    pop(def, `ЖЕРТВА −${drainDmg}`, "#f43f5e");
   }
   pop(act, `+${hv} HP`, "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Жертовний Кубок +${hv} HP${P[def] && P[def].alive ? ` (забере −${drainDmg} HP у ${P[def].name} наприкінці кола)` : ""}`);
 }
 if (!c._colHex && c.t === "Φ" && P[act].alive) {
  const wasBurning = (P[act].fx || []).some(f => f.t === "b");
  let rawV = val(c, P[act].hp) + (wasBurning ? 10 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await salamanderBloodFx(act, wasBurning, hv, () => {
   if (wasBurning) P[act].fx = P[act].fx.filter(f => f.t !== "b");
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].burnImmune = Math.max(P[act].burnImmune || 0, 2);
   pop(act, wasBurning ? `+${hv} HP (ПОЛУМ'Я ЗГАШЕНО!)` : `+${hv} HP`, wasBurning ? "#fde047" : "#4ade80");
   pop(act, "ІМУНІТЕТ ДО ГОРІННЯ (2)", "#fb923c");
   upd();
  });
  ev.push(`${P[act].name}: Кров Саламандри +${hv} HP${wasBurning ? " (Горіння знято!)" : ""} та імунітет до Горіння на 2 кола`);
 }
 if (!c._colHex && c.t === "Ω" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const regV = healAmt(12, c);
  const tDur = 3 + durBonus();
  const grantRoot = !P[act].lifeRootUsed;
  await treeOfLifeFx(act, hv, regV, tDur, grantRoot, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].fx.push({ t: "g", v: regV, left: tDur });
   if (grantRoot) P[act].lifeRoot = 1;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, `+${regV}×${tDur}`, "#fde047");
   if (grantRoot) pop(act, "КОРІННЯ ЖИТТЯ", "#fef08a");
   upd();
  });
  ev.push(`${P[act].name}: Дерево Життя +${hv} HP, реген +${regV}×${tDur}${grantRoot ? " та захист від смерті «Коріння Життя»!" : ""}`);
 }
 if (!c._colHex && c.t === "б" && P[act].alive) {
  const tookPrev = (P[act].lastRoundDmgTaken || 0) > 0;
  let rawV = val(c, P[act].hp) + (tookPrev ? 4 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await healArtifactFx(act, "б", "#34d399", "#fde047", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, tookPrev ? `+${hv} HP (ПОДОРОЖНИК!)` : `+${hv} HP`, tookPrev ? "#fde047" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Подорожник +${hv} HP${tookPrev ? " (бонус після шкоди минулого кола!)" : ""}`);
 }
 if (!c._colHex && c.t === "г" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const shGain = Math.round(4 * mimicMult);
  dragonEchoShield = shGain;
  await healArtifactFx(act, "г", "#38bdf8", "#4ade80", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].tempShield = (P[act].tempShield || 0) + shGain;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, `+${shGain} ЩИТ (1 ХІД)`, "#38bdf8");
   snd("shield");
   upd();
  });
  ev.push(`${P[act].name}: Бинт легіонера +${hv} HP та +${shGain} тимчасового щита на 1 хід`);
 }
 if (!c._colHex && c.t === "д" && P[act].alive) {
  const hasReg = (P[act].fx || []).some(f => f.t === "g");
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const delAmt = Math.round(5 * mimicMult);
  await healArtifactFx(act, "д", "#10b981", "#a7f3d0", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, `+${hv} HP`, "#4ade80");
   if (!hasReg) {
    P[act].delayedHeal = (P[act].delayedHeal || 0) + delAmt;
    pop(act, `+${delAmt} НАСТ. КОЛА`, "#34d399");
   }
   upd();
  });
  ev.push(`${P[act].name}: Фляга мандрівника +${hv} HP${!hasReg ? ` та відкладене зцілення +${delAmt} HP на початку наступного кола` : ""}`);
 }
 if (!c._colHex && c.t === "ж" && P[act].alive) {
  const priorHeals = P[act].healsPlayedCount || 0;
  let rawV = val(c, P[act].hp) + priorHeals * 2;
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await healArtifactFx(act, "ж", "#f59e0b", "#4ade80", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, priorHeals > 0 ? `+${hv} HP (+${priorHeals * 2})` : `+${hv} HP`, priorHeals > 0 ? "#fde047" : "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Медовий пряник +${hv} HP${priorHeals > 0 ? ` (+${priorHeals * 2} за ${priorHeals} зіграних хілів)` : ""}`);
 }
 if (!c._colHex && c.t === "з" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  let reducedCnt = 0;
  await healArtifactFx(act, "з", "#38bdf8", "#6ee7b7", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   reducedCnt = shortenNegativeEffects(act);
   pop(act, `+${hv} HP`, "#4ade80");
   if (reducedCnt > 0) pop(act, `ДЕБАФИ −1 КОЛО`, "#7dd3fc");
   upd();
  });
  ev.push(`${P[act].name}: Джерельна роса +${hv} HP${reducedCnt > 0 ? ` та скорочує всі дебафи на 1 коло (${reducedCnt})` : ""}`);
 }
 if (!c._colHex && c.t === "и" && P[act].alive) {
  const hadShield = ((P[act].relicShield || 0) + (P[act].tempShield || 0) > 0) || (P[act].shellDef || 0) > 0 || (P[act].iceArmor || 0) > 0;
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const shGain = Math.round((hadShield ? 14 : 7) * mimicMult);
  dragonEchoShield = shGain;
  await healArtifactFx(act, "и", "#38bdf8", "#fde047", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].relicShield = (P[act].relicShield || 0) + shGain;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, hadShield ? `+${shGain} ЩИТ (×2!)` : `+${shGain} ЩИТ`, "#38bdf8");
   snd("shield");
   upd();
  });
  ev.push(`${P[act].name}: Амулет Скарабея +${hv} HP та +${shGain} щита${hadShield ? " (подвоєно поверх щита!)" : ""}`);
 }
 if (!c._colHex && c.t === "й" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await healArtifactFx(act, "й", "#2dd4bf", "#4ade80", () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].forestMossPending = 1;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, "ЛІСОВИЙ СПОКІЙ (+11)", "#2dd4bf");
   upd();
  });
  ev.push(`${P[act].name}: Лісовий мох +${hv} HP та «Лісовий спокій» (+11 HP наприкінці кола без отриманої шкоди)`);
 }
 if (!c._colHex && c.t === "л" && P[act].alive) {
  const lowHp = P[act].hp < 35;
  let rawV = val(c, P[act].hp) + (lowHp ? 10 : 0);
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(rawV * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await valkyrieKissFx(act, lowHp, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, lowHp ? `+${hv} HP (ВАЛЬКІРІЯ!)` : `+${hv} HP`, lowHp ? "#fde047" : "#4ade80");
   if (lowHp) {
    P[act].valkyrieBuff = (P[act].valkyrieBuff || 0) + 5;
    pop(act, "+5 ДО АТАКИ!", "#c084fc");
   }
   upd();
  });
  ev.push(`${P[act].name}: Поцілунок Валькірії +${hv} HP${lowHp ? " (<35 HP: бонус +10 HP та +5 до наступної атаки!)" : ""}`);
 }
 if (!c._colHex && c.t === "м" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const upCands = (P[act].hand || []).map((_, idx) => idx).filter(idx => !isSp(P[act].hand[idx].t) && (P[act].hand[idx].r === 0 || P[act].hand[idx].r === 1));
  const pickPos = upCands.length ? await syncRng(act, "fern_up", upCands.length) : -1;
  if (myGame !== gameId) return;
  const upIdx = pickPos >= 0 ? upCands[pickPos] : -1;
  let upMsg = "", newCol = "#c084fc";
  if (upIdx >= 0) {
   const tc = P[act].hand[upIdx];
   const oldR = tc.r;
   const oldNm = cardName(tc);
   tc.r = oldR + 1;
   if (tc.t !== "d" && tc.t !== "h") tc.rarityScale = (tc.rarityScale || 1) * (oldR === 0 ? 1.4 : 1.35);
   newCol = R[tc.r] ? R[tc.r].c : "#c084fc";
   upMsg = `«${oldNm}» → ${R[tc.r].n} (${cardName(tc)})`;
  }
  await fernUpgradeFx(act, upIdx, newCol, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, `+${hv} HP`, "#4ade80");
   if (upIdx >= 0) pop(act, `РІДКІСТЬ +1!`, newCol);
   upd();
  });
  ev.push(`${P[act].name}: Папороть-квітка +${hv} HP${upMsg ? ` та підвищує ${upMsg}!` : ""}`);
 }
 if (!c._colHex && c.t === "п" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await golemHeartFx(act, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].stoneSkinRounds = Math.max(P[act].stoneSkinRounds || 0, 2);
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, "КАМ'ЯНА ШКІРА −5 (2)", "#f97316");
   snd("shield");
   upd();
  });
  ev.push(`${P[act].name}: Серце Голема +${hv} HP та «Кам'яна шкіра» (−5 шкоди від кожної атаки на 2 кола)!`);
 }
 if (!c._colHex && c.t === "ф" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await dragonBloodCastFx(act, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].dragonBloodActive = 1;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, "ДРАКОНЯЧА КРОВ ×1.5!", "#f43f5e");
   if ((P[act].tourIdx ?? act) === 0) renderHand();
   upd();
  });
  ev.push(`${P[act].name}: Кров Дракона +${hv} HP та баф «Драконяча кров» (наступний хіл спрацює на 100% + 50%)!`);
 }
 if (!c._colHex && c.t === "ц" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const atkIdxs = (P[act].hand || []).map((_, idx) => idx).filter(idx => DMG_CARDS_ALL.includes(P[act].hand[idx].t));
  let weakAtkIdx = -1;
  if (atkIdxs.length > 0) {
   atkIdxs.sort((u, v) => val(P[act].hand[u], P[act].hp) - val(P[act].hand[v], P[act].hp));
   weakAtkIdx = atkIdxs[0];
   P[act].hand[weakAtkIdx].b = (P[act].hand[weakAtkIdx].b || 0) + 10;
  }
  await perunBlessingFx(act, weakAtkIdx, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   pop(act, `+${hv} HP`, "#4ade80");
   if (weakAtkIdx >= 0) pop(act, "+10 БЛИСКАВКА!", "#fde047");
   upd();
  });
  ev.push(`${P[act].name}: Благословення Перуна +${hv} HP${weakAtkIdx >= 0 ? ` та +10 назавжди до «${cardName(P[act].hand[weakAtkIdx])}»!` : ""}`);
 }
 if (!c._colHex && c.t === "ч" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const newMaxHp = (P[act].maxHp || 100) + 15;
  await idunnApplesFx(act, newMaxHp, () => {
   P[act].maxHp = (P[act].maxHp || 100) + 15;
   P[act].hp = Math.min(P[act].maxHp, P[act].hp + hv);
   pop(act, `MAX HP +15 (→${P[act].maxHp})`, "#fde047");
   pop(act, `+${hv} HP`, "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Яблука Ідунн збільшують максимум здоров'я до ${P[act].maxHp} HP (+15) та відновлюють +${hv} HP!`);
 }
 if (!c._colHex && c.t === "ш" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  const shGain = Math.round(15 * mimicMult);
  dragonEchoShield = shGain;
  const fxNegCnt = (P[act].fx || []).filter(f => f.t === "p" || f.t === "b" || f.t === "bld" || f.t === "sc").length;
  const nonFxNegCnt = NEGATIVE_KEYS.filter(k => k !== "pz" && k !== "bn" && k !== "bld" && k !== "sc" && EFFECT_DEFS[k].active(P[act])).length;
  const debuffCnt = fxNegCnt + nonFxNegCnt;
  const hadFr = !!P[act].frost || (P[act].specFreeze || 0) > 0;
  const regV = healAmt(9, c);
  const pDur = 2 + durBonus();
  await philosopherStoneFx(act, debuffCnt, () => {
   clearAllNegativeEffects(P[act]);
   if (hadFr) { fz[act] = false; sfz[act] = false; frostShatter(act); }
   tw[act] = false;
   if ((P[act].tourIdx ?? act) === 0) renderHand();
   for (let t = 0; t < debuffCnt; t++) {
    P[act].fx.push({ t: "g", v: regV, left: pDur });
   }
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].relicShield = (P[act].relicShield || 0) + shGain;
   pop(act, `+${hv} HP · +${shGain} ЩИТ`, "#fde047");
   if (debuffCnt > 0) pop(act, `ТРАНСМУТАЦІЯ: +${regV * debuffCnt}×${pDur}`, "#4ade80");
   upd();
  });
  ev.push(`${P[act].name}: Філософський камінь +${hv} HP, +${shGain} щита${debuffCnt > 0 ? ` та трансмутує ${debuffCnt} дебаф(и) у регенерацію +${regV * debuffCnt} HP/коло на ${pDur} кола!` : ""}`);
 }
 if (!c._colHex && c.t === "щ" && P[act].alive) {
  let hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(Math.round(val(c, P[act].hp) * mimicMult * (wk ? 0.7 : 1)), c), act === steps[1].act));
  await eternalYouthFx(act, () => {
   P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
   P[act].eternalYouthBonus = 1;
   pop(act, `+${hv} HP`, "#4ade80");
   pop(act, "ВІЧНА МОЛОДІСТЬ +25%!", "#6ee7b7");
   upd();
  });
  ev.push(`${P[act].name}: Джерело Вічної Молодості +${hv} HP та постійна аура (+25% до всіх майбутніх карт лікування до кінця бою)!`);
 }
 if (!c._colHex && ("h123456πρσ".includes(c.t) || (c.t === "v" && !vDrained)) && P[act].hp > 0) {
 let hv = Math.round(val(c, P[act].hp) * mimicMult);
 if (c.t === "6" && P[act].hp < 30) hv += Math.round(7 * mimicMult);
 if (wk) hv = Math.round(hv * .7);
 if (half && c.t === "v") hv = Math.round(hv / 2);
 hv = applyDisorientHeal(act, applyRelicHealBonus(act, healAmt(hv, c), act === steps[1].act));
 P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + hv);
 pop(act, "+" + hv, "#4ade80");
 burst(act, "#4ade80");
 snd("heal");
 ev.push(`${P[act].name} +${hv} HP`);
 }

 // Кров Дракона (ф): повторне спрацювання наступної карти лікування на 50% сили
 if (hadDragonBlood && dragonEchoBase > 0 && P[act].alive) {
  P[act].dragonBloodActive = 0;
  const echoHv = Math.ceil(dragonEchoBase * 0.5);
  const echoSh = dragonEchoShield > 0 ? Math.ceil(dragonEchoShield * 0.5) : 0;
  await dragonBloodEchoFx(act, echoHv);
  P[act].hp = Math.min(P[act].maxHp || 100, P[act].hp + echoHv);
  recordHeal(act, echoHv, false);
  if (echoSh > 0) {
   if (c.t === "г") P[act].tempShield = (P[act].tempShield || 0) + echoSh;
   else P[act].relicShield = (P[act].relicShield || 0) + echoSh;
  }
  pop(act, `+${echoHv} HP${echoSh > 0 ? ` · +${echoSh} ЩИТ` : ""} (КРОВ ДРАКОНА!)`, "#f43f5e");
  ev.push(`${P[act].name}: «Драконяча кров» повторно активує «${cardName(c)}» на 50% (+${echoHv} HP${echoSh > 0 ? `, +${echoSh} щита` : ""})!`);
  if ((P[act].tourIdx ?? act) === 0) renderHand();
  upd();
 }

 thaw(act);
 upd();
 await sl(650);
 }

 (ev.length ? ev : ["Спокійний обмін ходами"]).forEach(pushLog);
 await sl(750);
}

function isPlayerDefinitivelyEliminatedFromTour() {
  if (!TOUR) return false;
  const myTIdx = TOUR.online ? (TOUR.myTourIdx ?? 0) : 0;
  const W = TOUR.wins || [];
  const target = Number(TOUR.target) || 2;
  if (W.some(w => (Number(w) || 0) >= target)) return true;
  if (Array.isArray(TOUR.finalists) && TOUR.finalists.length === 2) {
    return !TOUR.finalists.includes(myTIdx);
  }
  const myWins = Number(W[myTIdx]) || 0;
  const othersWithOne = W.filter((w, idx) => idx !== myTIdx && (Number(w) || 0) >= 1).length;
  if (myWins === 0 && othersWithOne >= 1) return true;
  const liveOthers = alive().filter(i => (P[i].globalTourIdx ?? P[i].tourIdx ?? i) !== myTIdx);
  if (liveOthers.length > 0 && liveOthers.every(i => {
    const gi = P[i].globalTourIdx ?? P[i].tourIdx ?? i;
    return (Number(W[gi]) || 0) >= target - 1;
  })) return true;
  return false;
}

function setTourSpectating(active) {
  tourSpectating = !!active;
  const skipBtn = $("btn-tour-skip");
  if (skipBtn) {
    const isOnline = !!(window.NET && NET.active);
    const shouldShow = tourSpectating && (!!TOUR || P.length >= 3 || isOnline);
    skipBtn.style.display = shouldShow ? "inline-flex" : "none";
    const lbl = skipBtn.querySelector(".btn-lbl");
    if (lbl) {
      if (isOnline) {
        lbl.textContent = "Вийти в лобі";
      } else if (TOUR) {
        lbl.textContent = isPlayerDefinitivelyEliminatedFromTour() ? "Вийти" : "Наступний раунд";
      } else {
        lbl.textContent = "Вийти в лобі";
      }
    }
  }
}

function exitSpectatorToMenu() {
  gameId++;
  isPaused = false;
  clearTurnTimer();
  setTourSpectating(false);
  hideEndOverlays();
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.closePostMatchModal === "function") {
    window.DCARD_MARKET.closePostMatchModal();
  }
  CAMPAIGN = null;
  TOUR = null;
  P = [];
  window._ACTIVE_DRAFT_MATCH = false;
  if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: false, keepArenaDom: false });
  $("ov").style.display = "flex";
  renderBentoHub("");
  if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
}

function exitOnlineBattleToRoomLobby(duringMatch = true) {
  gameId++;
  isPaused = false;
  clearTurnTimer();
  setTourSpectating(false);
  hideEndOverlays();
  if (window.DCARD_MARKET && typeof window.DCARD_MARKET.closePostMatchModal === "function") {
    window.DCARD_MARKET.closePostMatchModal();
  }
  TOUR = null;
  CAMPAIGN = null;
  P = [];
  window._ACTIVE_DRAFT_MATCH = false;
  CU = { a: -1, d: -1 };
  arrowKey = "";
  const seatsEl = $("seats");
  if (seatsEl) seatsEl.innerHTML = "";
  const handEl = $("hand");
  if (handEl) { handEl.innerHTML = ""; handEl.className = "off"; handEl._handSig = ""; }
  if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: true, keepArenaDom: false });
  $("ov").style.display = "flex";
  renderBentoHub("");
  if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
  if (window.DCARD_NET && typeof DCARD_NET.returnToRoomLobby === "function") {
    DCARD_NET.returnToRoomLobby(duringMatch);
  }
}
window.exitOnlineBattleToRoomLobby = exitOnlineBattleToRoomLobby;

function clearTartarusFx() {
  tartarusTimers.forEach(id => clearTimeout(id));
  tartarusTimers = [];
  document.body.classList.remove("fx-tartarus-collapse");
  document.querySelectorAll(".tartarus-debris-layer").forEach(el => el.remove());
  document.querySelectorAll(".pl-molten-cracks").forEach(el => el.remove());
  document.querySelectorAll(".pl.pl-tartarus-victim, .pl.pl-tartarus-sink").forEach(el => {
    el.classList.remove("pl-tartarus-victim", "pl-tartarus-sink");
  });
  const ashField = $("lose-ash-field");
  if (ashField) ashField.innerHTML = "";
}

function hideEndOverlays() {
  if (endFxTimer) { clearTimeout(endFxTimer); endFxTimer = null; }
  clearTartarusFx();
  const winOv = $("win-ov");
  const loseOv = $("lose-ov");
  if (winOv) winOv.classList.remove("show");
  if (loseOv) loseOv.classList.remove("show", "interactive");
  const actBox = $("lose-actions");
  if (actBox) actBox.style.display = "none";
  document.body.classList.remove("fx-victory-slowmo");
  const tbl = $("tbl"), ringEl = $("ring"), stage = $("stage");
  if (tbl) tbl.classList.remove("fx-table-triumph");
  if (ringEl) ringEl.classList.remove("fx-table-triumph");
  if (stage) stage.classList.remove("fx-defeat-shake");
}

function getSeatScreenPoint(idx) {
  if (idx >= 0 && typeof seatC === "function" && $("p" + idx)) {
    const pt = seatC(idx);
    if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) return pt;
  }
  const el = idx >= 0 ? $("p" + idx) : null;
  if (el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function populateLoseAshField() {
  const field = $("lose-ash-field");
  if (!field) return;
  field.innerHTML = "";
  const count = (typeof SETTINGS !== "undefined" && SETTINGS.particles === false) ? 10 : 28;
  for (let i = 0; i < count; i++) {
    const f = document.createElement("span");
    const isEmber = i % 3 === 0;
    f.className = isEmber ? "ash-flake ember" : "ash-flake";
    f.style.setProperty("--ax", (Math.random() * 100).toFixed(1) + "%");
    f.style.setProperty("--as", (isEmber ? (3 + Math.random() * 4) : (4 + Math.random() * 6)).toFixed(1) + "px");
    f.style.setProperty("--drift", ((Math.random() - 0.5) * 90).toFixed(1) + "px");
    f.style.setProperty("--dur", (3.2 + Math.random() * 3.4).toFixed(2) + "s");
    f.style.setProperty("--del", (Math.random() * 2.2).toFixed(2) + "s");
    f.style.setProperty("--op", (isEmber ? (0.72 + Math.random() * 0.28) : (0.38 + Math.random() * 0.35)).toFixed(2));
    field.appendChild(f);
  }
}

function spawnTartarusDebris(pt) {
  const layer = document.createElement("div");
  layer.className = "tartarus-debris-layer";
  layer.style.setProperty("--dx0", pt.x + "px");
  layer.style.setProperty("--dy0", pt.y + "px");

  const polys = [
    "polygon(12% 4%, 92% 14%, 80% 94%, 6% 78%)",
    "polygon(22% 0%, 100% 28%, 74% 100%, 0% 66%)",
    "polygon(4% 18%, 84% 4%, 96% 86%, 20% 96%)",
    "polygon(18% 8%, 94% 22%, 68% 96%, 4% 72%)"
  ];

  // 1) Темні уламки плашки, що розсипаються й важко падають униз
  for (let i = 0; i < 16; i++) {
    const sh = document.createElement("span");
    sh.className = "t-shard";
    sh.style.setProperty("--sw", (10 + Math.random() * 14).toFixed(1) + "px");
    sh.style.setProperty("--sh", (9 + Math.random() * 13).toFixed(1) + "px");
    sh.style.setProperty("--poly", polys[i % polys.length]);
    sh.style.setProperty("--ox", ((Math.random() - 0.5) * 76).toFixed(1) + "px");
    sh.style.setProperty("--oy", ((Math.random() - 0.5) * 68).toFixed(1) + "px");
    sh.style.setProperty("--vx", ((Math.random() - 0.5) * 120).toFixed(1) + "px");
    sh.style.setProperty("--vy", (95 + Math.random() * 125).toFixed(1) + "px");
    sh.style.setProperty("--rot", (((Math.random() > 0.5 ? 1 : -1) * (80 + Math.random() * 160))).toFixed(0) + "deg");
    sh.style.setProperty("--dur", (0.85 + Math.random() * 0.55).toFixed(2) + "s");
    sh.style.setProperty("--del", Math.floor(Math.random() * 140) + "ms");
    layer.appendChild(sh);
  }

  // 2) Попіл та тліючі іскри, що повільно підіймаються вгору з місця краху
  const ashCount = (typeof SETTINGS !== "undefined" && SETTINGS.particles === false) ? 12 : 26;
  for (let i = 0; i < ashCount; i++) {
    const ash = document.createElement("span");
    const isEmber = i % 2 === 0;
    ash.className = isEmber ? "t-ash ember" : "t-ash";
    ash.style.setProperty("--as", (isEmber ? (3.5 + Math.random() * 4) : (4.5 + Math.random() * 6)).toFixed(1) + "px");
    ash.style.setProperty("--ox", ((Math.random() - 0.5) * 86).toFixed(1) + "px");
    ash.style.setProperty("--oy", ((Math.random() - 0.5) * 62).toFixed(1) + "px");
    ash.style.setProperty("--drift", ((Math.random() - 0.5) * 84).toFixed(1) + "px");
    ash.style.setProperty("--rise", (130 + Math.random() * 185).toFixed(1) + "px");
    ash.style.setProperty("--dur", (1.9 + Math.random() * 1.6).toFixed(2) + "s");
    ash.style.setProperty("--del", Math.floor(Math.random() * 420) + "ms");
    ash.style.setProperty("--op", (isEmber ? (0.78 + Math.random() * 0.22) : (0.45 + Math.random() * 0.35)).toFixed(2));
    layer.appendChild(ash);
  }

  document.body.appendChild(layer);
  const rmId = setTimeout(() => layer.remove(), 3900);
  tartarusTimers.push(rmId);
}

function triggerTartarusDefeat(targetIdx) {
  clearTartarusFx();
  const pt = getSeatScreenPoint(targetIdx);
  const loseOv = $("lose-ov");
  if (loseOv) {
    loseOv.style.setProperty("--hit-x", pt.x + "px");
    loseOv.style.setProperty("--hit-y", pt.y + "px");
  }

  // 1. Стіл втрачає барви — перехід у холодний монохром/попіл
  document.body.classList.add("fx-tartarus-collapse");

  // 2. Розпечені тріщини по медальйону гравця
  const seatEl = targetIdx >= 0 ? $("p" + targetIdx) : null;
  if (seatEl) {
    seatEl.classList.add("pl-tartarus-victim");
    const svgNS = "http://www.w3.org/2000/svg";
    const crackSvg = document.createElementNS(svgNS, "svg");
    crackSvg.setAttribute("class", "pl-molten-cracks");
    crackSvg.setAttribute("viewBox", "0 0 120 140");
    crackSvg.setAttribute("preserveAspectRatio", "none");
    crackSvg.innerHTML =
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<path class="mc-glow" d="M60 66 L36 32 L14 8 M60 66 L88 28 L112 10 M60 66 L98 78 L118 98 M60 66 L74 112 L94 138 M60 66 L32 98 L8 128 M60 66 L16 62 L2 52"/>' +
        '<path class="mc-core" d="M60 66 L36 32 L14 8 M60 66 L88 28 L112 10 M60 66 L98 78 L118 98 M60 66 L74 112 L94 138 M60 66 L32 98 L8 128 M60 66 L16 62 L2 52"/>' +
      '</g>';
    seatEl.appendChild(crackSvg);
  }

  const canShake = typeof SETTINGS === "undefined" || SETTINGS.shake !== false;
  if (canShake && typeof shake === "function" && seatEl) {
    shake(seatEl);
  }
  const stage = $("stage");
  if (canShake && stage) {
    stage.classList.remove("fx-defeat-shake");
    void stage.offsetWidth;
    stage.classList.add("fx-defeat-shake");
    tartarusTimers.push(setTimeout(() => stage.classList.remove("fx-defeat-shake"), 440));
  }

  // 3. Плашка важко осідає й розсипається на темні уламки та тліючий попіл
  tartarusTimers.push(setTimeout(() => {
    if (seatEl) seatEl.classList.add("pl-tartarus-sink");
    spawnTartarusDebris(pt);
  }, 220));
}

function exitDefinitivelyEliminatedTour() {
  if (!TOUR) return exitSpectatorToMenu();
  if (TOUR.online) {
    return exitOnlineBattleToRoomLobby(true);
  }
  gameId++;
  isPaused = false;
  clearTurnTimer();
  setTourSpectating(false);
  hideEndOverlays();
  document.body.classList.remove("cine");
  CU = { a: -1, d: -1 };
  const handEl = $("hand");
  if (handEl) handEl.classList.add("off");
  const bannerEl = $("banner");
  if (bannerEl) bannerEl.innerHTML = "";

  // Досимулюємо завершення поточного раунду та фіналу серед інших учасників
  const W = TOUR.wins;
  if (!W.some(x => x >= TOUR.target)) {
    const liveBots = alive().filter(i => (P[i].tourIdx ?? i) !== 0);
    const fallbackBots = P.map((_, i) => i).filter(i => (P[i].tourIdx ?? i) !== 0);
    const pool = liveBots.length ? liveBots : fallbackBots;
    if (pool.length) {
      const chosen = pool[rnd(pool.length)];
      const tWinner = P[chosen] ? (P[chosen].tourIdx ?? chosen) : 1;
      W[tWinner] = (W[tWinner] || 0) + 1;
    }
  }
  if (!W.some(x => x >= TOUR.target)) {
    const oneWin = W.map((w, idx) => (idx !== 0 && w >= 1) ? idx : -1).filter(idx => idx >= 0);
    const candidates = oneWin.length ? oneWin : W.map((_, idx) => idx).filter(idx => idx !== 0);
    if (candidates.length >= 2) TOUR.finalists = candidates.slice(0, 2);
    const champPick = candidates[rnd(candidates.length)] ?? 1;
    W[champPick] = TOUR.target;
  }

  PROFILE.games++;
  PROFILE.streak = 0;
  saveProfile();
  snd("swap");
  return tourScreen();
}

function exitTourRoundEarly() {
  if (!TOUR) return;
  if (TOUR.online) {
    return exitOnlineBattleToRoomLobby(true);
  }
  gameId++;
  isPaused = false;
  clearTurnTimer();
  setTourSpectating(false);
  hideEndOverlays();
  document.body.classList.remove("cine");
  CU = { a: -1, d: -1 };
  const handEl = $("hand");
  if (handEl) handEl.classList.add("off");
  const bannerEl = $("banner");
  if (bannerEl) bannerEl.innerHTML = "";

  const liveBots = alive().filter(i => (P[i].tourIdx ?? i) !== 0);
  const fallbackBots = P.map((_, i) => i).filter(i => (P[i].tourIdx ?? i) !== 0);
  const pool = liveBots.length ? liveBots : fallbackBots;

  let chosenIdx = pool[0];
  if (pool.length > 1) {
    const totalW = pool.reduce((s, i) => s + Math.max(10, P[i].hp || 10), 0);
    let roll = Math.random() * totalW;
    for (const i of pool) {
      roll -= Math.max(10, P[i].hp || 10);
      if (roll <= 0) { chosenIdx = i; break; }
    }
  }
  if (chosenIdx != null && P[chosenIdx]) {
    const tWinner = P[chosenIdx].tourIdx ?? chosenIdx;
    TOUR.wins[tWinner] = (TOUR.wins[tWinner] || 0) + 1;
  }

  PROFILE.games++;
  PROFILE.streak = 0;
  saveProfile();

  const W = TOUR.wins;
  const champ = W.findIndex(x => x >= TOUR.target);
  if (champ >= 0) {
    snd("swap");
    return tourScreen();
  }

  const oneWinPlayers = W.map((wins, idx) => wins === 1 ? idx : -1).filter(idx => idx >= 0);
  if (oneWinPlayers.length === 2 && !oneWinPlayers.includes(0)) {
    TOUR.finalists = oneWinPlayers;
    snd("swap");
    return tourScreen();
  }

  snd("swap");
  return tourScreen();
}

function settleEarlyElimination() {
  if (earlyElimSettled) return earlyElimSummary;
  earlyElimSettled = true;
  const _wasOnline = !!(window.NET && NET.active);
  const _allowTrophies = !_wasOnline || window._ACTIVE_ONLINE_RANKED === true;
  const myElimPos = MATCH_ELIM_ORDER.indexOf(0);
  const myPlace = myElimPos >= 0
    ? Math.max(2, P.length - myElimPos)
    : Math.max(2, alive().length + 1);

  PROFILE.games++;
  PROFILE.streak = 0;
  saveProfile();

  let trophyRes = null;
  let eloRes = null;
  if (RANKED_MODE) {
    eloRes = settleRankedElo(false, false);
  } else if (!TOUR && !CAMPAIGN && _allowTrophies) {
    trophyRes = applyTrophyResult("quick", {
      playersCount: P.length,
      place: myPlace,
      wonMatch: false
    });
  }
  if (window.DCARD_CLOUD && !TOUR) {
    const foes = P.filter((_, idx) => idx !== 0).map(pl => pl.name);
    DCARD_CLOUD.recordMatch({
      mode: RANKED_MODE
        ? `Рейтинг · ${P.length}`
        : window._ACTIVE_DRAFT_MATCH
          ? `Вибір Мойр · ${P.length}`
          : _wasOnline ? "Онлайн-бій" : (P.length === 3 ? "Трикутник" : "Коло"),
      won: false,
      delta: RANKED_MODE ? (eloRes ? eloRes.delta : 0) : (trophyRes ? trophyRes.delta : 0),
      arena: CUR_ARENA ? CUR_ARENA.name : "Арена",
      foes
    });
  }
  const tokenDrops = (!TOUR && window.DCARD_MARKET)
    ? window.DCARD_MARKET.rollAndGrantMatchTokens({
        won: false,
        draw: false,
        mode: window._ACTIVE_DRAFT_MATCH ? "moirai" : (_wasOnline ? "online" : "quick")
      })
    : [];

  const _earlyMyP = P.find((pl, idx) => (pl.tourIdx ?? idx) === 0) || P[0];
  const _earlySt = (STAT && STAT[0]) || { dmg: 0, heal: 0 };
  earlyElimSummary = {
    place: myPlace,
    trophyRes,
    eloRes,
    isRanked: !!RANKED_MODE,
    tokenDrops,
    arenaName: CUR_ARENA ? CUR_ARENA.name : "Арена",
    matchStats: {
      dmg: Math.max(0, Math.round(Number(_earlySt.dmg) || 0)),
      heal: Math.max(0, Math.round(Number(_earlySt.heal) || 0)),
      cards: Math.max(0, Math.round(Number(_earlyMyP ? _earlyMyP.cardsPlayedCount : 0) || 0))
    }
  };
  return earlyElimSummary;
}

function showTourDefeatChoice(myIdx, myGame, opts = {}) {
  return new Promise(resolve => {
    const loseOv = $("lose-ov");
    const subEl = $("lose-sub");
    const pillEl = $("lose-trophy-pill");
    const actBox = $("lose-actions");
    const watchBtn = $("btn-lose-watch");
    const exitBtn = $("btn-lose-exit");

    if (!loseOv || !actBox || !watchBtn || !exitBtn) {
      resolve("watch");
      return;
    }

    const isDefinitivelyOut = !!opts.definitivelyEliminated;
    const isRoundOver = !!opts.roundOver;
    const isOnline = !!(TOUR && TOUR.online);

    if (endFxTimer) { clearTimeout(endFxTimer); endFxTimer = null; }
    if (pillEl) { pillEl.innerHTML = ""; pillEl.classList.remove("show"); }

    if (subEl) {
      if (isDefinitivelyOut) {
        subEl.textContent = "Ти вибув із турніру";
      } else {
        subEl.textContent = "Раунд програно — ти ще в турнірі";
      }
    }

    const watchTxt = watchBtn.querySelector(".act-txt");
    const exitTxt = exitBtn.querySelector(".act-txt");

    if (isDefinitivelyOut) {
      watchBtn.style.display = "inline-flex";
      if (watchTxt) watchTxt.textContent = "Спостерігати далі";
      exitBtn.style.display = "inline-flex";
      exitBtn.classList.remove("next-round");
      if (exitTxt) exitTxt.textContent = isOnline ? "Вийти в лобі" : "Вийти";
    } else {
      // Гравець ще залишається в турнірі: замість «Вийти» — «Наступний раунд»
      watchBtn.style.display = isRoundOver ? "none" : "inline-flex";
      if (watchTxt) watchTxt.textContent = "Спостерігати";
      exitBtn.style.display = isOnline && !isRoundOver ? "none" : "inline-flex";
      exitBtn.classList.add("next-round");
      if (exitTxt) exitTxt.textContent = "Наступний раунд";
      if (isOnline && !isRoundOver) {
        if (watchTxt) watchTxt.textContent = "Спостерігати до наступного раунду";
      }
    }

    actBox.style.display = "flex";

    triggerTartarusDefeat(myIdx);
    populateLoseAshField();
    snd("tartarus");

    loseOv.classList.remove("show", "interactive");
    endFxTimer = setTimeout(() => {
      if (myGame !== gameId) return;
      void loseOv.offsetWidth;
      loseOv.classList.add("show", "interactive");
    }, 240);

    const cleanup = () => {
      watchBtn.onclick = null;
      exitBtn.onclick = null;
      exitBtn.classList.remove("next-round");
      watchBtn.style.display = "inline-flex";
      exitBtn.style.display = "inline-flex";
      hideEndOverlays();
    };

    watchBtn.onclick = () => {
      if (myGame !== gameId) return resolve("aborted");
      snd("swap");
      cleanup();
      setTourSpectating(true);
      isPaused = false;
      resolve("watch");
    };

    exitBtn.onclick = () => {
      if (myGame !== gameId) return resolve("aborted");
      cleanup();
      if (isRoundOver) {
        resolve("next_or_exit");
        return;
      }
      if (isDefinitivelyOut) {
        exitDefinitivelyEliminatedTour();
      } else {
        exitTourRoundEarly();
      }
      resolve("exit");
    };
  });
}

async function checkTourPlayerEliminated(myGame) {
  if (tourElimPromptShown || myGame !== gameId) return false;
  const myIdx = P.findIndex((p, i) => (p.tourIdx ?? i) === 0);
  if (myIdx < 0) return false;
  const me = P[myIdx];
  if (!me || (me.alive && me.hp > 0)) return false;
  if (alive().length <= 1) return false;

  tourElimPromptShown = true;
  const handEl = $("hand");
  if (handEl) handEl.classList.add("off");

  // 1. ТУРНІР (офлайн або онлайн)
  if (TOUR) {
    const isDefOut = isPlayerDefinitivelyEliminatedFromTour();
    if (!TOUR.online) isPaused = true;
    const choice = await showTourDefeatChoice(myIdx, myGame, {
      definitivelyEliminated: isDefOut,
      roundOver: false
    });
    return choice === "exit" || choice === "aborted" || myGame !== gameId;
  }

  // 2. ШВИДКИЙ БІЙ / ДРАФТ / ОНЛАЙН НА 3+ ГРАВЦІВ — миттєва поразка + панель завершення
  if (P.length >= 3) {
    const isOnline = !!(window.NET && NET.active);
    if (!isOnline) isPaused = true;
    const summary = settleEarlyElimination();

    // Одразу програємо анімацію поразки
    triggerTartarusDefeat(myIdx);
    populateLoseAshField();
    snd("tartarus");
    const loseOv = $("lose-ov");
    const subEl = $("lose-sub");
    const pillEl = $("lose-trophy-pill");
    const actBox = $("lose-actions");
    if (pillEl) {
      if (summary.isRanked && summary.eloRes) {
        pillEl.innerHTML = buildEloDeltaHtml(summary.eloRes);
        pillEl.classList.add("show");
      } else {
        pillEl.innerHTML = (summary.trophyRes && summary.trophyRes.delta !== 0) ? buildTrophyDeltaHtml(summary.trophyRes) : "";
        pillEl.classList.toggle("show", !!(summary.trophyRes && summary.trophyRes.delta !== 0));
      }
    }
    if (subEl) subEl.textContent = `${summary.place} місце · ${summary.arenaName}`;
    if (actBox) actBox.style.display = "none";
    if (loseOv) {
      loseOv.classList.remove("show", "interactive");
      void loseOv.offsetWidth;
      loseOv.classList.add("show");
    }

    await new Promise(r => setTimeout(r, 1250));
    if (myGame !== gameId) return true;
    hideEndOverlays();

    // Якщо в онлайні матч вже встиг завершитись за час анімації — end() сам покаже фінальний екран
    if (alive().length <= 1) return false;

    return new Promise(resolve => {
      const doExitToLobby = () => {
        if (isOnline) {
          exitOnlineBattleToRoomLobby(true);
        } else {
          exitSpectatorToMenu();
        }
        resolve(true);
      };
      const doSpectate = () => {
        if (myGame !== gameId) return resolve(true);
        setTourSpectating(true);
        isPaused = false;
        resolve(false);
      };

      if (window.DCARD_MARKET && typeof window.DCARD_MARKET.showPostMatchModal === "function") {
        window.DCARD_MARKET.showPostMatchModal({
          outcome: "lose",
          won: false,
          headline: "ПОРАЗКА",
          subtitle: `${summary.arenaName} · ${summary.place} місце`,
          trophyRes: summary.trophyRes,
          isRanked: !!summary.isRanked,
          eloDelta: summary.eloRes ? summary.eloRes.delta : undefined,
          eloAfter: summary.eloRes ? summary.eloRes.after : undefined,
          tokenDrops: summary.tokenDrops,
          matchStats: summary.matchStats || null,
          actions: [
            {
              id: "btn-pm-spectate",
              label: "Спостерігати",
              variant: "secondary",
              icon: "eye",
              onClick: doSpectate
            },
            {
              id: "btn-pm-exit",
              label: "Вийти в лобі",
              variant: "primary",
              icon: "exit",
              onClick: doExitToLobby
            }
          ]
        });
      } else {
        doExitToLobby();
      }
    });
  }

  return false;
}

async function run(myGame) {
 let lastA = -1, ROUND_NUM = 1;
 setRoundCounter(ROUND_NUM);
 while (myGame === gameId) {
 while (isPaused) await sl(200);
 while (!P[ptr].alive) ptr = (ptr + 1) % n;
 const a = ptr;
 if (a <= lastA) {
 lastA = -1;
 await tickFx();
 let heliosChargedAny = false;
 P.forEach((p, idx) => {
  p.attackedThisRound = false;
  p.roundHealAmt = 0;
  p.healedCardThisRound = false;
  p.lastRoundAction = null;
  p.lastRoundDmgTaken = p.curRoundDmgTaken || 0;
  p.curRoundDmgTaken = 0;
  if (p.fortuneKeep > 0) { p.fortuneKeep--; }
  else if (p.fortuneBonus > 0) { p.fortuneBonus = 0; }
  if (p.alive && p.hand) {
   p.hand.forEach(card => {
    if (card.t === "Ґ" && (card.heliosStacks || 0) < 5) {
     card.heliosStacks = (card.heliosStacks || 0) + 1;
     card._heliosFlash = true;
     heliosChargedAny = true;
     if ((p.tourIdx ?? idx) === 0) {
      pop(idx, `ГЕЛІОС +5 (−${val(card, p.hp)})!`, "#fde047");
      pushLog(`Геліос у твоїй руці накопичує сонячну силу (−${val(card, p.hp)} шкоди)!`);
     }
    }
    if ((card._reconTTL || 0) > 0) {
     card._reconTTL--;
     if (card._reconTTL <= 0) {
      delete card._reconBy;
      delete card._reconTTL;
     }
    }
   });
  }
 });
 if (heliosChargedAny) snd("heal");
 // Фляга мандрівника (д): відкладене зцілення (+5 HP) на початку наступного кола
 for (let di = 0; di < n; di++) {
  const dp = P[di];
  if (!dp || !dp.alive || !(dp.delayedHeal > 0)) continue;
  let dHl = healAmt(dp.delayedHeal);
  dp.delayedHeal = 0;
  if (hasRelic(di, "cup_asclepius")) dHl = Math.round(dHl * 1.2);
  if (dp.eternalYouthBonus > 0) dHl = Math.ceil(dHl * 1.25);
  if (dp.revHeal > 0) {
   dp.revHeal = 0;
   await reverseHealImpact(di, dHl);
   pushLog(`${dp.name}: Прокляття Ереба обертає Флягу мандрівника на −${dHl} HP!`);
  } else if (dp.noHeal > 0) {
   dp.noHeal = 0; dp.nhAge = 0;
   pop(di, "ЗЦІЛЕННЯ СПАЛЕНО!", "#5eead4"); burst(di, "#2dd4bf"); snd("shatter");
   pushLog(`${dp.name}: кайдани спалюють відкладене зцілення Фляги (+${dHl} HP)!`);
  } else {
   dp.hp = Math.min(dp.maxHp || 100, dp.hp + dHl);
   recordHeal(di, dHl, false);
   pop(di, `+${dHl} HP (ФЛЯГА)`, "#34d399");
   burst(di, "#34d399"); snd("heal");
   pushLog(`${dp.name}: Фляга мандрівника відновлює +${dHl} HP на початку кола!`);
  }
  upd();
  await sl(360);
 }
 upd();
 if (myGame !== gameId) return;
 if (alive().length <= 1) return end();
 if (await checkTourPlayerEliminated(myGame)) return;
 if (CUR_ARENA && CUR_ARENA.id === "eclipse") {
  ECLIPSE_ROUND++;
  const phaseIdx = Math.floor((ECLIPSE_ROUND - 1) / 2) % 2;
  const roundInPhase = ((ECLIPSE_ROUND - 1) % 2) + 1;
  const nextPhase = phaseIdx === 0 ? "day" : "night";
  const changed = nextPhase !== ECLIPSE_PHASE;
  setEclipsePhase(nextPhase, roundInPhase);
  if (changed) {
   snd(nextPhase === "day" ? "heal" : "thunder");
   pushLog(nextPhase === "day"
    ? "Світанок у Храмі Світил: лікування +25%, шкода −25%."
    : "Опустилася Ніч у Храмі Світил: шкода +25%, лікування −25%.");
  }
 }
 if (CUR_ARENA && CUR_ARENA.id === "astral") {
  setAstralRarity((ASTRAL_RARITY + 1) % 5, true);
 }
 ROUND_NUM++;
 setRoundCounter(ROUND_NUM);
 if (ROUND_NUM % 3 === 0) {
  P.forEach((p, idx) => {
   if (p.alive && hasRelic(idx, "breath_boreas")) {
    const foes = P.map((_, fi) => fi).filter(fi => fi !== idx && P[fi].alive);
    if (foes.length) {
     const target = foes[rnd(foes.length)];
     P[target].frost = 1;
     pop(target, "ПОДИХ БОРЕЯ!", "#7dd3fc");
     pushLog(`${p.name}: Подих Борея заморожує ${P[target].name}!`);
     upd();
    }
   }
  });
  // Пасив фінального боса Глави II (Борей, Володар Хуртовини): раз на 3 ходи «Крижаний порив»
  if (CAMPAIGN && CAMPAIGN.chapter === 2 && CAMPAIGN.lvl === 10 && P[1] && P[1].alive && P[0] && P[0].alive) {
   $("banner").innerHTML = `<span class="pill def" style="border-color:#7dd3fc;box-shadow:0 0 18px rgba(56,189,248,0.55)">${UI_IC.snow} БОРЕЙ ВИКЛИКАЄ «КРИЖАНИЙ ПОРИВ»!</span>`;
   await boreasPassiveGustFx(1, 0, () => {
    let gDmg = 4;
    if (P[0].tempShield > 0 && gDmg > 0) {
     const tAbs = Math.min(P[0].tempShield, gDmg);
     P[0].tempShield -= tAbs; gDmg -= tAbs;
     if (tAbs > 0 && (P[0].bannerId === "glacial_bastion" || P[0].bannerId === "aegis_permafrost") && typeof snowDustBlockFx === "function") {
      snowDustBlockFx(0, P[0].bannerId === "aegis_permafrost");
     }
    }
    if (P[0].relicShield > 0 && gDmg > 0) {
     const rAbs = Math.min(P[0].relicShield, gDmg);
     P[0].relicShield -= rAbs; gDmg -= rAbs;
     if (rAbs > 0 && (P[0].bannerId === "glacial_bastion" || P[0].bannerId === "aegis_permafrost") && typeof snowDustBlockFx === "function") {
      snowDustBlockFx(0, P[0].bannerId === "aegis_permafrost");
     }
    }
    if (gDmg > 0) {
     P[0].hp = Math.max(0, P[0].hp - gDmg);
     hit(0, gDmg);
    }
    P[0].atkDebuff = (P[0].atkDebuff || 0) + 4;
    pop(0, gDmg > 0 ? `ПОРИВ −${gDmg} · −4 АТАКА` : "ПОРИВ: −4 АТАКА", "#7dd3fc");
    pushLog(`Борей, Володар Хуртовини викликає «Крижаний порив»: −${gDmg} HP та −4 до наступної атаки ${P[0].name}!`);
    if (P[0].hp <= 0) { P[0].alive = false; pop(0, "ВИБУВ", "#ef4444"); }
    upd();
   });
   if (myGame !== gameId) return;
   if (alive().length <= 1) return end();
   await sl(380);
  }
  // Пасиви босів Глави III «Болото Гідри» (Рівень 7: Лернейська Гідра, Рівень 10: Архонт Гідрополіса)
  if (CAMPAIGN && CAMPAIGN.chapter === 3 && (CAMPAIGN.lvl === 7 || CAMPAIGN.lvl === 10) && P[1] && P[1].alive && P[0] && P[0].alive) {
   if (CAMPAIGN.lvl === 7) {
    $("banner").innerHTML = `<span class="pill def" style="border-color:#d4a24a;box-shadow:0 0 18px rgba(212,162,74,0.45)">${UI_IC.skull} ГІДРА АКТИВУЄ «КИСЛОТНУ РЕГЕНЕРАЦІЮ»!</span>`;
    const pDur = 2 + durBonus();
    P[0].fx.push({ t: "p", v: 6, left: pDur });
    pop(0, `ОТРУТА ГІДРИ −6×${pDur}`, "#4ade80");
    burst(0, "#4ade80");
    snd("poison");
    if (P[1].noHeal > 0) {
     P[1].noHeal = 0; P[1].nhAge = 0;
     pop(1, "РЕГЕН СПАЛЕНО!", "#5eead4");
     pushLog("Кайдани Фантома спалюють регенерацію Лернейської Гідри!");
    } else if (P[1].revHeal > 0) {
     P[1].revHeal = 0;
     await reverseHealImpact(1, 8);
     pushLog("Прокляття Ереба обертає регенерацію Гідри на −8 HP!");
    } else {
     const hGain = P[1].disorient > 0 ? 4 : 8;
     if (P[1].disorient > 0) { P[1].disorient = 0; P[1].dsAge = 0; }
     P[1].hp = Math.min(P[1].maxHp || 96, P[1].hp + hGain);
     recordHeal(1, hGain, false);
     pop(1, `+${hGain} HP ГІДРИ`, "#4ade80");
     burst(1, "#4ade80");
     pushLog(`Лернейська Гідра накладає Отруту −6×${pDur} та відновлює +${hGain} HP!`);
    }
    upd();
    if (myGame !== gameId) return;
    if (alive().length <= 1) return end();
    await sl(420);
   } else if (CAMPAIGN.lvl === 10) {
    $("banner").innerHTML = `<span class="pill def" style="border-color:#fde047;box-shadow:0 0 18px rgba(250,204,21,0.45)">${UI_IC.skull} АРХОНТ ВИКЛИКАЄ «ОТРУЙНИЙ МІАЗМ»!</span>`;
    const pDur = 2 + durBonus();
    P[0].fx.push({ t: "p", v: 7, left: pDur });
    P[0].atkDebuff = (P[0].atkDebuff || 0) + 4;
    pop(0, `МІАЗМ: ОТРУТА −7×${pDur} · −4`, "#4ade80");
    burst(0, "#4ade80");
    snd("poison");
    pushLog(`Архонт Гідрополіса накриває арену «Отруйним міазмом»: Отрута −7×${pDur} та −4 до атаки ${P[0].name}!`);
    upd();
    if (myGame !== gameId) return;
    if (alive().length <= 1) return end();
    await sl(420);
   }
  }
 }
 continue;
 }
 lastA = a;
 const d = tgt(a);

 let refilledAny = false;
 for (let idx = 0; idx < P.length; idx++) {
 const p = P[idx];
 if (p.alive && p.hand.length === 0) {
  refilledAny = true;
  p.refillCount = (p.refillCount || 0) + 1;
  if (RANKED_MODE && Array.isArray(p.rankedDeckBase) && p.rankedDeckBase.length) {
   p.rankedCycle = (p.rankedCycle || 1) + 1;
   p.rankedTempRestore = null;
   let exhaustedDeck = p.rankedDeckBase
     .filter(card => !(card.sp || isSp(card.t)) && (Number(card.r) || 0) < 3)
     .map(card => ({ t: card.t, r: card.r, sp: false }));
   if (!exhaustedDeck.length) {
     exhaustedDeck = [{ t: "d", r: 0, sp: false }, { t: "d", r: 1, sp: false }, { t: "h", r: 0, sp: false }];
   }
   p.hand = sortRankedHand(exhaustedDeck);
   pushLog(`${p.name}: коло #${p.rankedCycle} — ультимативні, міфічні та легендарні карти виснажено (${p.hand.length} карт повертається).`);
  } else if (window.NET && NET.active && window.DCARD_NET) {
   const rKey = `r${p.refillCount}_s${p.netSeat ?? idx}`;
   p.hand = await DCARD_NET.syncRefillHand(rKey, () => dealPool(idx, CUR_ARENA), myGame);
   if (myGame !== gameId) return;
  } else if (CUR_ARENA && CUR_ARENA.id === "mirror") {
   if (!CUR_ARENA._mirrorDecks) CUR_ARENA._mirrorDecks = {};
   if (!CUR_ARENA._mirrorDecks[p.refillCount]) {
    CUR_ARENA._mirrorDecks[p.refillCount] = dealPool(0, CUR_ARENA);
   }
   p.hand = JSON.parse(JSON.stringify(CUR_ARENA._mirrorDecks[p.refillCount]));
  } else if (CAMPAIGN && (P[idx].tourIdx ?? idx) === 1) {
   const cArr = CAMPAIGN.chapter === 3 && typeof CAMPAIGN_CHAPTER_3 !== "undefined"
     ? CAMPAIGN_CHAPTER_3
     : CAMPAIGN.chapter === 2 && typeof CAMPAIGN_CHAPTER_2 !== "undefined"
     ? CAMPAIGN_CHAPTER_2
     : CAMPAIGN_CHAPTER_1;
   const cNode = cArr.find(x => x.lvl === CAMPAIGN.lvl);
   p.hand = cNode
     ? (CAMPAIGN.chapter === 3 ? buildCampaignChapter3EnemyDeck(cNode) : JSON.parse(JSON.stringify(cNode.deck)))
     : dealPool(idx, CUR_ARENA);
  } else if (CAMPAIGN && (P[idx].tourIdx ?? idx) === 0) {
   p.hand = buildCampaignPlayerDeck(CAMPAIGN.lvl, CAMPAIGN.chapter || 1);
  } else {
   p.hand = dealPool(idx, CUR_ARENA);
  }
  if ((P[idx].tourIdx ?? idx) === 0) renderHand();
  pop(idx, `+${p.hand.length} КАРТ`, "#e0b86a");
 }
 }
 if (refilledAny) snd("cardShuffle", { count: 5 });

 const tarActive = P[a].slow > 0;
 CU = { a, d, tar: tarActive };
 upd();
 $("table").querySelectorAll(".tc").forEach(x => x.remove());
 T = {};
 const aIsMe = (P[a].tourIdx ?? a) === 0, dIsMe = (P[d].tourIdx ?? d) === 0;
 snd("turnChange", { isMyTurn: aIsMe || dIsMe });
 if (tarActive) {
 pop(a, "СМОЛА: ЗАХИСТ!", "#c084fc");
 snd("poison");
 $("banner").innerHTML = aIsMe
 ? `<span class="pill def" style="border-color:#c084fc;box-shadow:0 0 18px #a855f788">${UI_IC.hourglass} СМОЛА АЇДА: Ти втратив атаку і ЗАХИЩАЄШСЯ від <b>${P[d].name}</b>!</span>`
 : dIsMe
 ? `<span class="pill att" style="border-color:#c084fc;box-shadow:0 0 18px #a855f788">${UI_IC.hourglass} ${P[a].name} у смолі — ТИ АТАКУЄШ ЙОГО ПЕРШИМ!</span>`
 : `<span class="pill" style="border-color:#c084fc;color:#e9d5ff">${UI_IC.hourglass} ${P[a].name} у смолі ← атакує <b>${P[d].name}</b></span>`;
 } else {
 $("banner").innerHTML = aIsMe ? `<span class="pill att">ТИ АТАКУЄШ → <b>${P[d].name}</b></span>` : dIsMe ? `<span class="pill def">ТИ ЗАХИЩАЄШСЯ від <b>${P[a].name}</b></span>` : `<span class="pill">${P[a].name} vs ${P[d].name}</span>`;
 }

 const pl = {};
 let seen = "";
 const duelOrder = tarActive ? [d, a] : [a, d];
 for (const [k, p] of duelOrder.entries()) {
 while (isPaused) await sl(200);
 if (myGame !== gameId) return;
 focus(p);
 await sl(650);
 let i, c;
 if (window.NET && NET.active && window.DCARD_NET) {
   const turnKey = `t${turn}_k${k}`;
   const cSeat = P[p].netSeat ?? p;
   if (p === 0 && (P[0].tourIdx ?? 0) === 0) {
     i = P[0].labyrinth > 0 ? await pickLabyrinthCard(0, myGame) : await pick(0, seen);
     if (myGame !== gameId) return;
     c = P[0].hand.splice(i, 1)[0];
     await DCARD_NET.publishMove(turnKey, cSeat, i, c);
   } else if (P[p].isBot && (typeof DCARD_NET.isMatchAuthority === "function" ? DCARD_NET.isMatchAuthority() : NET.isHost)) {
     if (P[p].labyrinth > 0) {
       i = await pickLabyrinthCard(p, myGame);
       if (myGame !== gameId) return;
     } else {
       await sl(520);
       if (myGame !== gameId) return;
       i = bot(p, seen);
     }
     c = P[p].hand.splice(i, 1)[0];
     await DCARD_NET.publishMove(turnKey, cSeat, i, c);
   } else {
     pushLog(`Очікуємо хід ${P[p].name}...`);
     const mv = await DCARD_NET.awaitMove(turnKey, cSeat, myGame, () => {
       const bi = bot(p, seen);
       return { cardIdx: bi, card: P[p].hand[bi] };
     });
     if (myGame !== gameId) return;
     P[p].labyrinth = 0;
     if (mv && mv.card) {
       const safeIdx = Math.max(0, Math.min(P[p].hand.length - 1, mv.cardIdx));
       P[p].hand.splice(safeIdx, 1);
       c = Object.assign({}, mv.card);
     } else {
       i = bot(p, seen);
       c = P[p].hand.splice(i, 1)[0];
     }
   }
 } else {
   i = P[p].labyrinth > 0 ? await pickLabyrinthCard(p, myGame) : await pick(p, seen);
   while (isPaused) await sl(200);
   if (myGame !== gameId) return;
   c = P[p].hand.splice(i, 1)[0];
 }
 P[p].cardsPlayedCount = (P[p].cardsPlayedCount || 0) + 1;
 if (RANKED_MODE && P[p]) {
  if (c && (c.sp || isSp(c.t))) P[p].rankedSpecUsed = true;
  if (Array.isArray(P[p].rankedTempRestore)) {
   restoreRankedTempHandAfterPlay(p, i, c);
  }
 }
 delete c._reconBy;
 delete c._reconTTL;
 if (isSp(c.t) && hasRelic(p, "echo_altar") && !P[p].echoUsed) {
   P[p].echoUsed = true;
   P[p].hand.push(Object.assign({}, c));
   pop(p, "ЕХО ВІВТАРЯ!", "#fde047");
   pushLog(`${P[p].name}: Ехо Вівтаря повертає «${cardName(c)}» у руку!`);
 }
 if ((P[p].tourIdx ?? p) === 0) trackCardPlayed(c);
 if (isColosseumHex(c, P[p].hp)) {
 c._colHex = true;
 c._colHexDmg = colosseumHexDmg(c, P[p].hp);
 }
 pl[p] = c;
 if ((P[p].tourIdx ?? p) === 0) renderHand();
 throwCard(p, c, k, (P[p].tourIdx ?? p) !== 0);
 seen = (CUR_ARENA && CUR_ARENA.blindCards) ? "q" : ((c._colHex || "dpkboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧяюєїґ".includes(c.t)) ? "d" : HEAL_CARDS.includes(c.t) ? "h" : "x");
 upd();
 await sl(750);
 }

 for (const p of duelOrder) {
 if ((P[p].tourIdx ?? p) !== 0) await reveal(p, pl[p]);
 }
 await sl(380);
 document.body.classList.add("cine");
 try {
  await fight(a, d, pl);
 } finally {
  document.body.classList.remove("cine");
 }
 if (myGame !== gameId) return;

 P.forEach((p, idx) => {
 p.tookPrevDmg = !!p.tookNextDmg;
 p.tookNextDmg = false;
 if (p.tookPrevDmg) SESSION_PREV_DMG[idx] = true;
 });
 if (alive().length <= 1) return end();
 if (await checkTourPlayerEliminated(myGame)) return;
 ptr = (a + 1) % n;
 turn++;
 await sl(450);
 }
}

function endFx(win, who, done, trophyRes = null, eloRes = null) {
 hideEndOverlays();
 const ov = $(win ? "win-ov" : "lose-ov");
 const pillEl = $(win ? "win-trophy-pill" : "lose-trophy-pill");
 if (pillEl) {
   if (eloRes) {
     pillEl.innerHTML = buildEloDeltaHtml(eloRes);
     pillEl.classList.add("show");
   } else {
     pillEl.innerHTML = trophyRes ? buildTrophyDeltaHtml(trophyRes) : "";
     pillEl.classList.toggle("show", !!trophyRes);
   }
 }
 if (win) {
   const subEl = $("win-sub");
   if (subEl) subEl.textContent = who || "Арена підкорена";
   document.body.classList.add("fx-victory-slowmo");
   const tbl = $("tbl"), ringEl = $("ring");
   if (tbl) tbl.classList.add("fx-table-triumph");
   if (ringEl) ringEl.classList.add("fx-table-triumph");

   endFxTimer = setTimeout(() => {
     document.body.classList.remove("fx-victory-slowmo");
     ov.classList.remove("show");
     void ov.offsetWidth;
     ov.classList.add("show");
     endFxTimer = setTimeout(() => {
       hideEndOverlays();
       done();
     }, 2250);
   }, 300);
 } else {
   const myIdx = P.findIndex((p, i) => (p.tourIdx ?? i) === 0);
   const subEl = $("lose-sub");
   if (subEl) subEl.textContent = who || "Тебе перемогли";
   const actBox = $("lose-actions");
   if (actBox) actBox.style.display = "none";

   triggerTartarusDefeat(myIdx >= 0 ? myIdx : 0);
   populateLoseAshField();
   ov.classList.remove("show", "interactive");
   endFxTimer = setTimeout(() => {
     void ov.offsetWidth;
     ov.classList.add("show");
     endFxTimer = setTimeout(() => {
       hideEndOverlays();
       done();
     }, 2550);
   }, 240);
 }
}

function end() {
 CU = { a: -1, d: -1 };
 const _arEnd = $("athena-recon"); if (_arEnd) { _arEnd.classList.remove("show"); _arEnd.innerHTML = ""; }
 setTourSpectating(false);
 upd();
 const gid = gameId;
 const a = alive().sort((x, y) => P[y].hp - P[x].hp);
 const myNick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
 let t = "", w = 0;
 let newlyUnlockedCampaignReward = null;
 let newlyAwardedCampaignCase = null;
 let campBonusTokens = [];
 const iAmInMatch = P.some(p => (p.tourIdx ?? 0) === 0);
 const topTourIdx = a.length ? (P[a[0]].tourIdx ?? a[0]) : -1;
 const alreadySettledEarly = !!earlyElimSettled;

 if (!a.length) {
   t = "Нічия!";
   if (iAmInMatch && !alreadySettledEarly) { PROFILE.games++; PROFILE.streak = 0; saveProfile(); }
 } else if (topTourIdx === 0) {
   t = `${myNick} ПЕРЕМІГ!`;
   w = 1;
   if (iAmInMatch && !alreadySettledEarly) { PROFILE.games++; PROFILE.wins++; PROFILE.streak++; }
   let wonCampaignLvl = null;
   if (CAMPAIGN && (CAMPAIGN.chapter === 1 || CAMPAIGN.chapter === 2 || CAMPAIGN.chapter === 3)) {
     const cCh = CAMPAIGN.chapter;
     const cArr = cCh === 3 && typeof CAMPAIGN_CHAPTER_3 !== "undefined"
       ? CAMPAIGN_CHAPTER_3
       : cCh === 2 && typeof CAMPAIGN_CHAPTER_2 !== "undefined"
       ? CAMPAIGN_CHAPTER_2
       : CAMPAIGN_CHAPTER_1;
     const cNode = cArr.find(x => x.lvl === CAMPAIGN.lvl);
     if (cNode) {
       wonCampaignLvl = cNode.lvl;
       window._cfActiveChapter = cCh;
       const myFinalHp = P[0] ? P[0].hp : 100;
       const earnedStars = myFinalHp >= 65 ? 3 : myFinalHp >= 30 ? 2 : 1;
       const cState = getCampaignState(cCh);
       cState.stars[cNode.lvl] = Math.max(cState.stars[cNode.lvl] || 0, earnedStars);
       if (!cState.cleared.includes(cNode.lvl)) cState.cleared.push(cNode.lvl);
       const firstTimeReward = !cState.rewards.includes(cNode.rewardId);
       if (firstTimeReward) {
         cState.rewards.push(cNode.rewardId);
         if (Array.isArray(cNode.bonusTokens)) {
           campBonusTokens = cNode.bonusTokens.map(bt => ({ rarity: bt.rarity, amount: bt.amount, bonusTag: cNode.title }));
         }
         if (cNode.caseRarity && window.DCARD_MARKET) {
           window.DCARD_MARKET.addCaseToInventory(cNode.caseRarity, 1);
           newlyAwardedCampaignCase = {
             caseRarity: cNode.caseRarity,
             nodeTitle: cNode.title,
             earnedStars
           };
         }
         if (cNode.bonusCardBackId) {
           if (!Array.isArray(PROFILE.ownedCosmetics)) PROFILE.ownedCosmetics = [];
           if (!PROFILE.ownedCosmetics.includes(cNode.bonusCardBackId)) {
             PROFILE.ownedCosmetics.push(cNode.bonusCardBackId);
           }
         }
         if (cNode.bonusBannerId) {
           if (!Array.isArray(PROFILE.ownedCosmetics)) PROFILE.ownedCosmetics = [];
           if (!PROFILE.ownedCosmetics.includes(cNode.bonusBannerId)) {
             PROFILE.ownedCosmetics.push(cNode.bonusBannerId);
           }
         }
         if (cNode.bonusTitleId) {
           if (!Array.isArray(PROFILE.ownedCosmetics)) PROFILE.ownedCosmetics = [];
           if (!PROFILE.ownedCosmetics.includes(cNode.bonusTitleId)) {
             PROFILE.ownedCosmetics.push(cNode.bonusTitleId);
           }
         }
         if (cNode.bonusTitleId || cNode.bonusBannerId || cNode.bonusCardBackId) {
           newlyUnlockedCampaignReward = cCh === 3
             ? {
                 type: "boss_bundle",
                 badge: "УНІКАЛЬНИЙ ТРОФЕЙ ГЛАВИ III",
                 label: "Титул «Володар Боліт» + Скриня Гідрополіса",
                 sub: "Легендарну нагороду Гідрополіса додано до твого Профілю!"
               }
             : cCh === 2
             ? {
                 type: "boss_bundle",
                 badge: "УНІКАЛЬНИЙ ТРОФЕЙ ГЛАВИ II",
                 label: "Сорочка карт «Серце Хуртовини»",
                 sub: "Легендарний трофей Борея додано до гардеробу твого Профілю!"
               }
             : {
                 type: "boss_bundle",
                 badge: "УНІКАЛЬНИЙ ТРОФЕЙ ГЛАВИ I",
                 label: "Титул «Підкорювач Поліса» + Плашка «Лавр Поліса»",
                 sub: "Ексклюзивні нагороди за першу перемогу над Центуріоном додано до Профілю!"
               };
         } else if (cNode.rewardType !== "case") {
           const cleanLabel = cNode.rewardLabel
             .replace(/^[^:]+:\s*/, "")
             .replace(/[«»]/g, "")
             .trim();
           const catLabel = cNode.rewardType === "avatar" ? "Аватар"
             : cNode.rewardType === "banner" ? "Щит-Штандарт"
             : cNode.rewardType === "cardBack" ? "Сорочка карт"
             : "Титул";
           newlyUnlockedCampaignReward = {
             type: cNode.rewardType,
             itemId: cNode.rewardId,
             label: `${catLabel}: «${cleanLabel}»`,
             cat: catLabel,
             nodeTitle: cNode.title,
             earnedStars
           };
         }
       }
       if (!cNode.isSide) {
         if (cCh === 3) {
           PROFILE.campaign3MaxLvl = Math.min(10, Math.max(PROFILE.campaign3MaxLvl || 1, cNode.lvl + 1));
         } else if (cCh === 2) {
           PROFILE.campaign2MaxLvl = Math.min(10, Math.max(PROFILE.campaign2MaxLvl || 1, cNode.lvl + 1));
         } else {
           PROFILE.campaignMaxLvl = Math.min(10, Math.max(PROFILE.campaignMaxLvl || 1, cNode.lvl + 1));
           window._selCampaignLvl = PROFILE.campaignMaxLvl;
         }
       }
       t = `${UI_IC.trophy} ${cNode.title} (${earnedStars} ${UI_IC.star})! Отримано: ${cNode.rewardLabel}`;
     }
   }
   if (iAmInMatch && !alreadySettledEarly) saveProfile();
 } else {
   t = `Переміг ${P[a[0]].name}`;
   if (iAmInMatch && !alreadySettledEarly) { PROFILE.games++; PROFILE.streak = 0; saveProfile(); }
 }

 const winner = a.length === 1 ? a[0] : -1;
 const isOnlineTour = !!(TOUR && TOUR.online);
 const winnerGlobalIdx = winner >= 0 ? (P[winner].globalTourIdx ?? P[winner].tourIdx ?? winner) : -1;
 if (TOUR && winnerGlobalIdx >= 0 && !isOnlineTour) {
   TOUR.wins[winnerGlobalIdx] = (TOUR.wins[winnerGlobalIdx] || 0) + 1;
 } else if (TOUR && isOnlineTour && winnerGlobalIdx >= 0) {
   // Локальний прев'ю-інкремент до приходу авторитетного знімку хоста
   if (TOUR._countedRound !== TOUR.round) {
     TOUR._countedRound = TOUR.round;
     TOUR.wins[winnerGlobalIdx] = (TOUR.wins[winnerGlobalIdx] || 0) + 1;
   }
 }

 // Нарахування та списання кубків або ELO (Рейтинговий режим)
 const _wasRankedMatch = !!RANKED_MODE;
 const _wasOnlineMatch = !!(window.NET && NET.active);
 const _keepOnlineGroup = _wasOnlineMatch && !!(window.NET && NET.roomId);
 const _allowTrophies = !_wasRankedMatch && (!_wasOnlineMatch || window._ACTIVE_ONLINE_RANKED === true);
 let trophyRes = alreadySettledEarly && earlyElimSummary ? earlyElimSummary.trophyRes : null;
 let eloRes = alreadySettledEarly && earlyElimSummary ? earlyElimSummary.eloRes : null;
 if (!alreadySettledEarly && _wasRankedMatch && iAmInMatch) {
   eloRes = settleRankedElo(w === 1, !a.length);
 } else if (!alreadySettledEarly && !TOUR && !CAMPAIGN && iAmInMatch && _allowTrophies) {
   let myPlace = P.length;
   if (topTourIdx === 0) {
     myPlace = 1;
   } else {
     const myElimPos = MATCH_ELIM_ORDER.indexOf(0);
     if (myElimPos >= 0) {
       myPlace = Math.max(2, P.length - myElimPos);
     } else {
       const ranked = P.map((pl, idx) => ({ id: pl.tourIdx ?? idx, hp: pl.hp })).sort((x, y) => y.hp - x.hp);
       myPlace = Math.max(1, ranked.findIndex(x => x.id === 0) + 1);
     }
   }
   trophyRes = applyTrophyResult("quick", {
     playersCount: P.length,
     place: myPlace,
     wonMatch: w === 1
   });
 }
 if (!alreadySettledEarly && window.DCARD_CLOUD && iAmInMatch && !TOUR) {
   const foes = P.filter((_, idx) => idx !== 0).map(pl => pl.name);
   DCARD_CLOUD.recordMatch({
     mode: _wasRankedMatch
       ? `Рейтинг · ${P.length === 2 ? "1×1" : P.length}`
       : window._ACTIVE_DRAFT_MATCH
         ? `Вибір Мойр · ${P.length === 2 ? "1×1" : P.length}`
         : _wasOnlineMatch
           ? (window._ACTIVE_ONLINE_MODE === "tournament" ? "Онлайн · Турнір" : "Онлайн-бій")
           : CAMPAIGN ? "Шлях Арен" : (P.length === 2 ? "Дуель 1×1" : P.length === 3 ? "Трикутник" : "Коло"),
     won: w === 1,
     delta: _wasRankedMatch ? (eloRes ? eloRes.delta : 0) : (trophyRes ? trophyRes.delta : 0),
     arena: CUR_ARENA ? CUR_ARENA.name : "Арена",
     foes
   });
 }
 if (_wasOnlineMatch && window.DCARD_NET) {
   const isAuth = typeof DCARD_NET.isMatchAuthority === "function" ? DCARD_NET.isMatchAuthority() : NET.isHost;
   if (isOnlineTour) {
     // НЕ закриваємо онлайн-кімнату після проміжного раунду турніру!
     if (isAuth) {
       DCARD_NET.hostCompleteTourRound(TOUR.round, winnerGlobalIdx, STAT);
     }
   } else if (typeof DCARD_NET.enterOnlinePostMatch === "function") {
     // Постійна кімната: залишаємо групу відкритою та запускаємо голосування за наступну гру!
     DCARD_NET.enterOnlinePostMatch();
   } else {
     DCARD_NET.finishOnlineMatch();
   }
 }

 const _campNodeRef = CAMPAIGN
   ? (CAMPAIGN.chapter === 3 && typeof CAMPAIGN_CHAPTER_3 !== "undefined"
       ? CAMPAIGN_CHAPTER_3
       : CAMPAIGN.chapter === 2 && typeof CAMPAIGN_CHAPTER_2 !== "undefined"
       ? CAMPAIGN_CHAPTER_2
       : CAMPAIGN_CHAPTER_1).find(x => x.lvl === CAMPAIGN.lvl)
   : null;
 const _postModeKey = CAMPAIGN
   ? "campaign"
   : window._ACTIVE_DRAFT_MATCH
     ? "moirai"
     : _wasOnlineMatch
       ? "online"
       : "quick";
 const _postModeLabel = _wasRankedMatch
   ? `Рейтинг · ${P.length === 2 ? "1×1" : P.length + " гравці"}`
   : window._ACTIVE_DRAFT_MATCH
     ? `Вибір Мойр · ${P.length === 2 ? "1×1" : P.length}`
     : _wasOnlineMatch
       ? "Онлайн-бій"
       : CAMPAIGN
         ? "Шлях Арен"
         : (P.length === 2 ? "Швидка дуель" : P.length === 3 ? "Трикутник" : "Коло");
 const _postArenaName = CUR_ARENA ? CUR_ARENA.name : "Арена";
 const _postWinnerName = a.length ? P[a[0]].name : "";
 const _wasDraftMatch = !!window._ACTIVE_DRAFT_MATCH;
 const _wasPlayersCount = P.length || 2;
 const _wasCampaign = CAMPAIGN ? { chapter: CAMPAIGN.chapter, lvl: CAMPAIGN.lvl } : null;
 const _myPIdx = P.findIndex((pl, idx) => (pl.tourIdx ?? idx) === 0);
 const _myPlayer = _myPIdx >= 0 ? P[_myPIdx] : null;
 const _myStatIdx = _myPlayer ? (_myPlayer.globalTourIdx ?? _myPlayer.tourIdx ?? _myPIdx) : 0;
 const _myStatObj = (STAT && STAT[_myStatIdx]) || { dmg: 0, heal: 0, big: 0, specs: 0 };
 const _matchStats = (iAmInMatch && _myPlayer) ? {
   dmg: Math.max(0, Math.round(Number(_myStatObj.dmg) || 0)),
   heal: Math.max(0, Math.round(Number(_myStatObj.heal) || 0)),
   cards: Math.max(0, Math.round(Number(_myPlayer.cardsPlayedCount) || 0))
 } : null;

 let _nextCampaignTarget = null;
 if (_wasCampaign && w === 1) {
   const _cArr = getCampaignNodes(_wasCampaign.chapter);
   const _nextSame = _cArr.find(x => !x.isSide && x.lvl === _wasCampaign.lvl + 1 && isCampaignNodeUnlocked(x, _wasCampaign.chapter));
   if (_nextSame) {
     _nextCampaignTarget = { chapter: _wasCampaign.chapter, lvl: _nextSame.lvl };
   } else if (_wasCampaign.lvl === 10 && _wasCampaign.chapter < 3) {
     const _nextCh = _wasCampaign.chapter + 1;
     const _nextChArr = getCampaignNodes(_nextCh);
     const _firstNext = _nextChArr.find(x => !x.isSide && x.lvl === 1);
     if (_firstNext) _nextCampaignTarget = { chapter: _nextCh, lvl: _firstNext.lvl };
   }
 }

 const _matchTokenDrops = alreadySettledEarly && earlyElimSummary
   ? (earlyElimSummary.tokenDrops || [])
   : ((!TOUR && iAmInMatch && window.DCARD_MARKET)
     ? window.DCARD_MARKET.rollAndGrantMatchTokens({
         won: w === 1,
         draw: !a.length,
         mode: _postModeKey,
         isCampaignBoss: !!(_campNodeRef && _campNodeRef.isBoss),
         isChapterClear: !!(_campNodeRef && (_campNodeRef.isFinal || _campNodeRef.lvl === 10)),
         bonusTokens: campBonusTokens
       })
     : []);

 snd(w ? "win" : "tartarus");
 const cleanupMatchForReplay = () => {
   CAMPAIGN = null;
   RANKED_MODE = false;
   RANKED_OPP_ELO = 1000;
   P = [];
   window._ACTIVE_DRAFT_MATCH = false;
   if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: false, keepArenaDom: false });
   if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
 };

 let _playAgainLabel = null;
 let _onPlayAgain = null;
 if (!_keepOnlineGroup && !TOUR && !_wasOnlineMatch) {
   if (_wasCampaign) {
     if (w === 1 && _nextCampaignTarget) {
       _playAgainLabel = "НАСТУПНИЙ БІЙ";
       _onPlayAgain = () => {
         cleanupMatchForReplay();
         launchCampaignBattleDirect(_nextCampaignTarget.chapter, _nextCampaignTarget.lvl);
       };
     } else if (w === 1) {
       _playAgainLabel = "МАПА КАМПАНІЇ";
       _onPlayAgain = () => {
         cleanupMatchForReplay();
         $("ov").style.display = "flex";
         renderBentoHub("");
         openCampaignMap(null, _wasCampaign.chapter);
       };
     } else {
       _playAgainLabel = "СПРОБУВАТИ ЩЕ";
       _onPlayAgain = () => {
         cleanupMatchForReplay();
         launchCampaignBattleDirect(_wasCampaign.chapter, _wasCampaign.lvl);
       };
     }
   } else if (_wasRankedMatch) {
     _playAgainLabel = "ГРАТИ ЩЕ";
     _onPlayAgain = () => {
       cleanupMatchForReplay();
       startRankedMatch(_wasPlayersCount);
     };
   } else if (_wasDraftMatch) {
     _playAgainLabel = "ГРАТИ ЩЕ";
     _onPlayAgain = () => {
       cleanupMatchForReplay();
       if (window.DraftEngine && typeof window.DraftEngine.startOffline === "function") {
         $("ov").style.display = "flex";
         renderBentoHub("");
         window.DraftEngine.startOffline(_wasPlayersCount);
       } else {
         start(_wasPlayersCount);
       }
     };
   } else {
     _playAgainLabel = "ГРАТИ ЩЕ";
     _onPlayAgain = () => {
       cleanupMatchForReplay();
       start(_wasPlayersCount);
     };
   }
 }

 const exitToMainMenu = () => {
   CAMPAIGN = null;
   RANKED_MODE = false;
   RANKED_OPP_ELO = 1000;
   P = [];
   window._ACTIVE_DRAFT_MATCH = false;
   if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: false, keepArenaDom: false });
   if (_keepOnlineGroup && window.DCARD_NET && typeof DCARD_NET.leaveRoom === "function") {
     DCARD_NET.leaveRoom(true);
   }
   $("ov").style.display = "flex";
   renderBentoHub(t);
   if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
 };

 const returnToPersistentLobby = () => {
   CAMPAIGN = null;
   RANKED_MODE = false;
   RANKED_OPP_ELO = 1000;
   P = [];
   window._ACTIVE_DRAFT_MATCH = false;
   if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: true, keepArenaDom: false });
   $("ov").style.display = "flex";
   renderBentoHub("");
   if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
   if (window.DCARD_NET && typeof DCARD_NET.returnToRoomLobby === "function") {
     DCARD_NET.returnToRoomLobby(false);
   }
 };

 const menu = () => {
   if (gid !== gameId) return;
   if (TOUR) {
     if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: !!TOUR.online, keepArenaDom: false });
     if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
     return tourScreen();
   }
   if (window.DCARD_MARKET && typeof window.DCARD_MARKET.showPostMatchModal === "function") {
     const outcome = !a.length ? "draw" : (w === 1 ? "win" : "lose");
     const headline = !a.length ? "НІЧИЯ" : (w === 1 ? "ПЕРЕМОГА" : "ПОРАЗКА");
     const subText = !a.length
       ? _postArenaName
       : w === 1
         ? (_campNodeRef ? _campNodeRef.title : _postArenaName)
         : (_campNodeRef ? `${_campNodeRef.title} · ${_campNodeRef.boss}` : `${_postArenaName} · Переміг ${_postWinnerName}`);
     window.DCARD_MARKET.showPostMatchModal({
       outcome,
       won: w === 1,
       draw: !a.length,
       headline,
       modeLabel: _postModeLabel,
       subtitle: subText,
       trophyRes: _wasRankedMatch ? null : trophyRes,
       isRanked: _wasRankedMatch,
       eloDelta: eloRes ? eloRes.delta : undefined,
       eloAfter: eloRes ? eloRes.after : (_wasRankedMatch ? PROFILE.elo : undefined),
       tokenDrops: _matchTokenDrops,
       matchStats: _matchStats,
       playAgainLabel: _playAgainLabel,
       onPlayAgain: _onPlayAgain,
       campaignReward: newlyUnlockedCampaignReward,
       campaignCaseReward: newlyAwardedCampaignCase,
       onlineRematch: _keepOnlineGroup,
       onReturnToLobby: _keepOnlineGroup ? returnToPersistentLobby : null,
       onExit: exitToMainMenu
     });
     return;
   }
   exitToMainMenu();
 };

 // Якщо гравець уже пройшов анімацію раннього вибуття і просто спостерігав до фіналу — одразу відкриваємо підсумки
 if (alreadySettledEarly && !TOUR) {
   hideEndOverlays();
   menu();
   return;
 }

 // У Турнірі після поразки в раунді (коли турнір ще не завершено):
 // якщо гравець ще в турнірі -> кнопка «Наступний раунд», якщо остаточно вибув -> «Вийти» та «Спостерігати далі»
 if (TOUR && w === 0 && iAmInMatch) {
   const W = TOUR.wins || [];
   const tourOver = W.some(x => x >= TOUR.target);
   if (!tourOver) {
     const myTIdx = TOUR.online ? (TOUR.myTourIdx ?? 0) : 0;
     const oneWin = W.map((wins, idx) => wins === 1 ? idx : -1).filter(idx => idx >= 0);
     if (oneWin.length === 2) TOUR.finalists = oneWin;
     const isDefOut = !!(TOUR.finalists && TOUR.finalists.length === 2 && !TOUR.finalists.includes(myTIdx));
     const myIdx = P.findIndex((p, i) => (p.tourIdx ?? i) === 0);
     showTourDefeatChoice(myIdx >= 0 ? myIdx : 0, gid, {
       definitivelyEliminated: isDefOut,
       roundOver: true
     }).then(choice => {
       if (gid !== gameId) return;
       if (isDefOut && choice === "next_or_exit") {
         exitDefinitivelyEliminatedTour();
         return;
       }
       menu();
     });
     return;
   }
 }

 if (!a.length) {
   endFx(false, "Нічия!", menu, _wasRankedMatch ? null : trophyRes, eloRes);
 } else {
   const winTitleSub = _wasRankedMatch
     ? "Рейтингова перемога"
     : CAMPAIGN
       ? "Арена підкорена"
       : TOUR
         ? ((TOUR.finalists && TOUR.finalists.length === 2) ? "Чемпіон фіналу" : "Раунд підкорено")
         : (P.length === 2 ? "Чемпіон дуелі" : "Арена підкорена");
   endFx(!!w, topTourIdx === 0 ? winTitleSub : `Переміг ${P[a[0]].name}`, menu, _wasRankedMatch ? null : trophyRes, eloRes);
 }
}

let _onlineTourTimerId = null;
function clearOnlineTourTimer() {
  if (_onlineTourTimerId) {
    if (window.MatchCleanup) MatchCleanup.clearInterval(_onlineTourTimerId);
    else clearInterval(_onlineTourTimerId);
    _onlineTourTimerId = null;
  }
}
window.clearOnlineTourTimer = clearOnlineTourTimer;

window.onOnlineTourSnapshot = function (td) {
  if (!td || !TOUR || !TOUR.online) return;
  const nTot = (td.players && td.players.length) || TOUR.n;
  TOUR.wins = Array.from({ length: nTot }, (_, i) => Number((td.wins && td.wins[i]) || 0));
  TOUR.relics = Array.from({ length: nTot }, (_, i) => Array.isArray(td.relics && td.relics[i]) ? td.relics[i].slice() : []);
  TOUR.finalists = (Array.isArray(td.finalists) && td.finalists.length === 2) ? td.finalists.slice() : null;
  TOUR.phase = td.phase || TOUR.phase;
  TOUR.champIdx = typeof td.champIdx === "number" ? td.champIdx : -1;
  TOUR.relicOffers = td.relicOffers || {};
  TOUR.relicPicks = td.relicPicks || {};
  TOUR.intermissionEndsAt = Number(td.intermissionEndsAt) || 0;
  if (Array.isArray(td.stat) && td.stat.length === nTot) {
    TOUR.stat = td.stat;
    STAT = td.stat;
  }
  const ov = $("ov");
  if (ov && ov.style.display !== "none" && (td.phase === "intermission" || td.phase === "finished")) {
    tourScreen(true);
  }
};

function tourScreen(isLiveRefresh = false) {
 clearOnlineTourTimer();
 if (!TOUR) return;
 const isOnlineTour = !!TOUR.online;
 const myTIdx = isOnlineTour ? (TOUR.myTourIdx ?? 0) : 0;
 const myUid = (window.DCARD_FB && DCARD_FB.uid) || "";

 const W = TOUR.wins;
 const champ = (isOnlineTour && typeof TOUR.champIdx === "number" && TOUR.champIdx >= 0)
   ? TOUR.champIdx
   : W.findIndex(x => x >= TOUR.target);
 const oneWinPlayers = W.map((wins, idx) => wins === 1 ? idx : -1).filter(idx => idx >= 0);
 if (champ < 0 && oneWinPlayers.length === 2) {
   TOUR.finalists = oneWinPlayers;
 }
 const myNick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
 const names = TOUR.names || [myNick, "Тінь", "Кібер", "Лорд"];

 // Офлайн-боти отримують по 1 випадковому Дару між раундами (в онлайні це робить Хост у Firebase)
 if (!isOnlineTour && champ < 0 && TOUR.botGrantedRound !== TOUR.round) {
   TOUR.botGrantedRound = TOUR.round;
   for (let bi = 1; bi < TOUR.n; bi++) {
     const owned = TOUR.relics[bi] || [];
     const avail = ALTAR_RELICS.filter(r => !owned.includes(r.id));
     if (avail.length) owned.push(avail[rnd(avail.length)].id);
     TOUR.relics[bi] = owned;
   }
 }

 const ov = $("ov");
 const root = $("bento-root");
 ov.style.display = "flex";

 // Підсумкова статистика відображається ТІЛЬКИ в самому кінці турніру
 if (champ >= 0) {
   const isChamp = champ === myTIdx;
   const isFinalist = !isChamp && ((TOUR.finalists && TOUR.finalists.includes(myTIdx)) || W[myTIdx] >= 1);
   const tourOutcome = isChamp ? "champion" : isFinalist ? "finalist" : "eliminated";
   const allowTourTrophies = !isOnlineTour || TOUR.ranked === true;
   const tourTrophyRes = allowTourTrophies ? applyTrophyResult("tournament", { tourOutcome, wonMatch: isChamp }) : null;
   if (window.DCARD_CLOUD) {
     DCARD_CLOUD.recordMatch({
       mode: isOnlineTour ? "Онлайн · Турнір" : "Турнір",
       won: isChamp,
       delta: tourTrophyRes ? tourTrophyRes.delta : 0,
       arena: "Турнір Олімпу",
       foes: names.filter((_, idx) => idx !== myTIdx)
     });
   }
   const tourTrophyHtml = tourTrophyRes ? `<div class="tour-trophy-wrap">${buildTrophyDeltaHtml(tourTrophyRes)}</div>` : "";
   const safeStat = (i) => (STAT && STAT[i]) || (TOUR.stat && TOUR.stat[i]) || { dmg: 0, heal: 0, big: 0, specs: 0 };

   const rows = names.map((nm, i) => {
     const st = safeStat(i);
     const badge = champ === i ? " " + UI_IC.crown : "";
     const rBadges = (TOUR.relics?.[i] || []).map(id => {
       const r = RELIC_BY_ID[id];
       return r ? `<span class="relic-mini tier-${r.tier}" title="${r.name}: ${r.desc}">${r.icon}</span>` : "";
     }).join("");
     return `<tr${champ === i ? ' style="color:#fde047;font-weight:800"' : ""}><td>${nm}${badge} ${rBadges}</td><td>${W[i]} / ${TOUR.target}</td><td>${st.dmg}</td><td>${st.big}</td><td>${st.specs}</td></tr>`;
   }).join("");
   const table = `<table class="tour-tbl"><tr><th>Гравець</th><th>Перемоги</th><th>Шкода</th><th>Макс. удар</th><th>Спецкарт</th></tr>${rows}</table>`;
   const name = names[champ];
   const tourN = TOUR.n || names.length || 3;
   const placeHeadline = isChamp
     ? "1 МІСЦЕ · ЧЕМПІОН ТУРНІРУ"
     : isFinalist
       ? "2 МІСЦЕ · ФІНАЛІСТ ТУРНІРУ"
       : (tourN >= 4 ? "3–4 МІСЦЕ У ТУРНІРІ" : "3 МІСЦЕ У ТУРНІРІ");
   const tourTokenDrops = window.DCARD_MARKET
     ? window.DCARD_MARKET.rollAndGrantMatchTokens({
         won: isChamp,
         mode: "tournament",
         tourPlayers: tourN,
         tourOutcome
       })
     : [];

   if (isOnlineTour && window.DCARD_NET) {
     if (typeof DCARD_NET.enterOnlinePostMatch === "function") {
       DCARD_NET.enterOnlinePostMatch();
     } else {
       DCARD_NET.finishOnlineMatch();
     }
   }
   const keepOnlineRoom = isOnlineTour && !!(window.NET && NET.roomId);
   TOUR = null;
   P = [];
   if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom, keepArenaDom: false });
   if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();

   if (window.DCARD_MARKET && typeof window.DCARD_MARKET.showPostMatchModal === "function") {
     renderBentoHub("");
     window.DCARD_MARKET.showPostMatchModal({
       outcome: isChamp ? "win" : "lose",
       won: isChamp,
       headline: isChamp ? "ПЕРЕМОГА" : "ПОРАЗКА",
       modeLabel: isOnlineTour ? `Онлайн · Турнір (${tourN} гр.)` : `Турнір (${tourN} гр.)`,
       subtitle: isChamp ? `Турнір Олімпу · 1 місце` : `${placeHeadline} · Чемпіон: ${name}`,
       trophyRes: tourTrophyRes,
       tokenDrops: tourTokenDrops,
       tourTableHtml: table,
       onlineRematch: keepOnlineRoom,
       onReturnToLobby: keepOnlineRoom ? () => {
         $("ov").style.display = "flex";
         renderBentoHub("");
         if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
         if (window.DCARD_NET && typeof DCARD_NET.returnToRoomLobby === "function") DCARD_NET.returnToRoomLobby(false);
       } : null,
       onExit: () => {
         if (keepOnlineRoom && window.DCARD_NET && typeof DCARD_NET.leaveRoom === "function") {
           DCARD_NET.leaveRoom(true);
         }
         $("ov").style.display = "flex";
         renderBentoHub(`${UI_IC.trophy} Чемпіон турніру: ${name}`);
         if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
       }
     });
     return;
   }

   if (root) {
     root.innerHTML = `
       <div class="tour-hub tour-final-reveal">
         <h1 class="res">${UI_IC.trophy} ${placeHeadline}</h1>
         ${tourTrophyHtml}
         ${table}
         <div class="tour-hub-actions">
           <button type="button" class="battle-start-btn tour-hub-btn" id="btn-tour-hub">${UI_IC.pillar} В Головне Меню</button>
         </div>
       </div>
     `;
     $("btn-tour-hub").onclick = () => {
       snd("swap");
       renderBentoHub(`${UI_IC.trophy} Чемпіон турніру: ${name}`);
     };
   }
   return;
 }

 const myOwned = TOUR.relics[myTIdx] || [];
 const isFreshOffer = !isLiveRefresh && (!TOUR.offeredRelics || TOUR._offeredForRound !== TOUR.round);
 if (isOnlineTour) {
   const srvOfferIds = (TOUR.relicOffers && TOUR.relicOffers[myUid]) || null;
   if (Array.isArray(srvOfferIds) && srvOfferIds.length) {
     TOUR.offeredRelics = srvOfferIds.map(id => RELIC_BY_ID[id]).filter(Boolean);
     TOUR._offeredForRound = TOUR.round;
   } else if (!TOUR.offeredRelics || TOUR._offeredForRound !== TOUR.round) {
     TOUR.offeredRelics = rollThreeRelics(myOwned);
     TOUR._offeredForRound = TOUR.round;
   }
 } else if (isFreshOffer) {
   TOUR.offeredRelics = rollThreeRelics(myOwned);
   TOUR._offeredForRound = TOUR.round;
 }

 const alreadySubmitted = isOnlineTour && !!(TOUR.relicPicks && TOUR.relicPicks[myUid]);
 let selectedRelicId = alreadySubmitted ? TOUR.relicPicks[myUid] : (TOUR.selectedRelicId || null);
 const isFinal = !!(TOUR.finalists && TOUR.finalists.length === 2);
 const amSpectatingFinal = isFinal && !TOUR.finalists.includes(myTIdx);
 const nextRoundNum = TOUR.round + 1;

 // Якщо гравець остаточно вибув перед фіналом і залишився спостерігати — показуємо екран глядача Фіналу
 if (amSpectatingFinal && root) {
   const f1 = names[TOUR.finalists[0]] || "Фіналіст 1";
   const f2 = names[TOUR.finalists[1]] || "Фіналіст 2";
   const scorePills = names.map((nm, i) => {
     const isFin = TOUR.finalists.includes(i);
     return `<div class="tour-score-chip ${isFin ? "fin" : ""}">
       <span class="tsc-name">${nm}</span>
       <span class="tsc-wins">${W[i]}/${TOUR.target}</span>
     </div>`;
   }).join("");
   const leftSec = isOnlineTour && TOUR.intermissionEndsAt
     ? Math.max(0, Math.ceil((TOUR.intermissionEndsAt - Date.now()) / 1000))
     : 0;
   root.innerHTML = `
     <div class="tour-hub">
       <div class="tour-stage-header">
         <div class="tour-round-done">ТИ ВИБУВ ІЗ ТУРНІРУ${isOnlineTour && leftSec > 0 ? ` · <span id="tour-online-cd">${leftSec}с</span>` : ""}</div>
         <h1 class="res tour-next-banner">${UI_IC.swords} ФІНАЛЬНА ДУЕЛЬ 1 НА 1</h1>
         <div class="tour-finalists-sub"><b>${f1}</b> проти <b>${f2}</b> · Режим глядача</div>
       </div>
       <div class="tour-score-strip">${scorePills}</div>
       <div class="tour-hub-actions">
         ${!isOnlineTour ? `<button type="button" class="battle-start-btn" id="btn-spec-final">${UI_IC.play} Спостерігати далі</button>` : `<span class="tour-wait-pill">${UI_IC.hourglass} Очікуємо старт фіналу...</span>`}
         <button type="button" class="icon-btn" id="btn-spec-exit">${UI_IC.exit} ${isOnlineTour ? "Вийти в лобі" : "Вийти"}</button>
       </div>
     </div>
   `;
   if ($("btn-spec-final")) {
     $("btn-spec-final").onclick = () => {
       TOUR.round++;
       start(2);
     };
   }
   if ($("btn-spec-exit")) {
     $("btn-spec-exit").onclick = () => {
       clearOnlineTourTimer();
       if (isOnlineTour) exitOnlineBattleToRoomLobby(true);
       else exitDefinitivelyEliminatedTour();
     };
   }
   return;
 }

 const bindDraftEvents = (animateEntrance = false) => {
   if (!TOUR) return;
   const f1 = isFinal ? names[TOUR.finalists[0]] : "";
   const f2 = isFinal ? names[TOUR.finalists[1]] : "";
   const picksMap = (isOnlineTour && TOUR.relicPicks) ? TOUR.relicPicks : {};
   const tPlayers = isOnlineTour ? (TOUR.players || []) : [];

   // Поточний рахунок перемог без проміжної статистики шкоди/ударів
   const scorePills = names.map((nm, i) => {
     const isFin = isFinal && TOUR.finalists.includes(i);
     const tp = tPlayers[i];
     const isReadyPick = isOnlineTour && tp && !!picksMap[tp.uid];
     const rBadges = (TOUR.relics?.[i] || []).map(id => {
       const r = RELIC_BY_ID[id];
       return r ? `<span class="relic-mini tier-${r.tier}" title="${r.name}: ${r.desc}">${r.icon}</span>` : "";
     }).join("");
     return `<div class="tour-score-chip ${isFin ? "fin" : ""} ${isReadyPick ? "is-ready" : ""}">
       <span class="tsc-name">${nm}</span>
       <span class="tsc-wins">${W[i]}/${TOUR.target}</span>
       ${rBadges ? `<span class="tsc-relics">${rBadges}</span>` : ""}
       ${isReadyPick ? `<span class="tsc-ready">Готово</span>` : ""}
     </div>`;
   }).join("");

   const cardsHtml = (TOUR.offeredRelics || []).map((r, idx) => `
     <div class="relic-tablet tier-${r.tier} ${r.id === "blood_altar" ? "cursed-blood" : ""} ${selectedRelicId === r.id ? "picked" : ""} ${alreadySubmitted ? "locked" : ""} ${animateEntrance ? "altar-enter" : ""}"
          style="${animateEntrance ? `--stagger:${idx * 115}ms` : ""}"
          data-relic="${r.id}">
       <div class="rt-sheen"></div>
       <div class="rt-tier">${r.tierName}</div>
       <div class="rt-ico">${r.icon}</div>
       <div class="rt-name">${r.name}</div>
       <div class="rt-desc">${r.desc}</div>
     </div>
   `).join("");

   const leftSec = isOnlineTour && TOUR.intermissionEndsAt
     ? Math.max(0, Math.ceil((TOUR.intermissionEndsAt - Date.now()) / 1000))
     : 18;
   const nextBtnLabel = isOnlineTour
     ? (alreadySubmitted
       ? `${UI_IC.hourglass} Очікуємо інших гравців...`
       : (isFinal ? `${UI_IC.swords} Підтвердити Дар · Фінал` : `${UI_IC.play} Підтвердити Дар · Раунд ${nextRoundNum}`))
     : (isFinal ? `${UI_IC.swords} Почати фінал` : `${UI_IC.play} В бій · Раунд ${nextRoundNum}`);

   root.innerHTML = `
     <div class="tour-hub">
       <div class="tour-stage-header">
         <div class="tour-round-done">РАУНД ${TOUR.round} ЗАВЕРШЕНО${isOnlineTour ? ` · <span id="tour-online-cd">${leftSec}с</span>` : ""}</div>
         <h1 class="res tour-next-banner">
           ${isFinal ? `${UI_IC.swords} ФІНАЛЬНА ДУЕЛЬ 1 НА 1` : `НАСТУПНИЙ: РАУНД ${nextRoundNum}`}
         </h1>
         ${isFinal ? `<div class="tour-finalists-sub"><b>${f1}</b> проти <b>${f2}</b> · Вирішальний бій</div>` : ""}
       </div>

       <div class="tour-score-strip">${scorePills}</div>

       <div class="altar-draft-zone ${animateEntrance ? "altar-zone-reveal" : ""}">
         <div class="altar-draft-title">${UI_IC.diamond} ОБЕРИ 1 ДАР ВІВТАРЯ ДО КІНЦЯ ТУРНІРУ ${UI_IC.diamond}</div>
         <div class="relic-grid">${cardsHtml}</div>
         <div class="tour-hub-actions">
           ${!isOnlineTour && TOUR.rerollsLeft > 0 ? `<button type="button" class="icon-btn reroll-btn" id="btn-reroll-relics">${UI_IC.dice} Оновити вибір (${TOUR.rerollsLeft})</button>` : ""}
           <button type="button" class="battle-start-btn" id="btn-next" ${(!selectedRelicId || alreadySubmitted) ? "disabled style='opacity:.45;cursor:not-allowed'" : ""}>
             ${nextBtnLabel}
           </button>
           ${isOnlineTour ? `<button type="button" class="icon-btn" id="btn-tour-leave">${UI_IC.exit} Покинути турнір</button>` : ""}
         </div>
       </div>
     </div>
   `;

   if (animateEntrance) {
     snd("swap");
     setTimeout(() => { if (typeof bell === "function") bell(); }, 180);
   }

   if (!alreadySubmitted) {
     root.querySelectorAll(".relic-tablet").forEach(el => {
       el.onclick = () => {
         selectedRelicId = el.getAttribute("data-relic");
         TOUR.selectedRelicId = selectedRelicId;
         snd("anvil");
         bindDraftEvents(false);
       };
     });
   }

   const rerollBtn = $("btn-reroll-relics");
   if (rerollBtn) {
     rerollBtn.onclick = () => {
       if (TOUR.rerollsLeft <= 0) return;
       TOUR.rerollsLeft--;
       const prevIds = TOUR.offeredRelics.map(x => x.id);
       TOUR.offeredRelics = rollThreeRelics([...myOwned, ...prevIds]);
       selectedRelicId = null;
       TOUR.selectedRelicId = null;
       snd("throw");
       bindDraftEvents(true);
     };
   }

   const leaveBtn = $("btn-tour-leave");
   if (leaveBtn) {
     leaveBtn.onclick = () => {
       clearOnlineTourTimer();
       abortMatchToMenu();
     };
   }

   $("btn-next").onclick = () => {
     if (!selectedRelicId || alreadySubmitted) return;
     if (isOnlineTour) {
       snd("anvil");
       TOUR.relicPicks = Object.assign({}, TOUR.relicPicks, { [myUid]: selectedRelicId });
       if (window.DCARD_NET) DCARD_NET.submitTourRelicPick(selectedRelicId);
       bindDraftEvents(false);
     } else {
       TOUR.relics[0].push(selectedRelicId);
       TOUR.offeredRelics = null;
       TOUR.selectedRelicId = null;
       TOUR.round++;
       start(isFinal ? 2 : TOUR.n);
     }
   };

   if (isOnlineTour) {
     clearOnlineTourTimer();
     const onlineTourTick = () => {
       if (!TOUR || !TOUR.online || TOUR.phase !== "intermission") {
         clearOnlineTourTimer();
         return;
       }
       const rem = TOUR.intermissionEndsAt ? Math.max(0, Math.ceil((TOUR.intermissionEndsAt - Date.now()) / 1000)) : 0;
       const cdEl = $("tour-online-cd");
       if (cdEl) cdEl.textContent = rem + "с";
       if (TOUR.intermissionEndsAt && Date.now() >= TOUR.intermissionEndsAt) {
         clearOnlineTourTimer();
         if (!TOUR.relicPicks?.[myUid] && TOUR.offeredRelics?.length) {
           const autoId = TOUR.selectedRelicId || TOUR.offeredRelics[0].id;
           if (window.DCARD_NET) DCARD_NET.submitTourRelicPick(autoId);
         }
         if (window.NET && NET.isHost && window.DCARD_NET) {
           DCARD_NET.hostStartNextTourRound();
         }
       }
     };
     _onlineTourTimerId = window.MatchCleanup ? MatchCleanup.setInterval(onlineTourTick, 400) : setInterval(onlineTourTick, 400);
   }
 };

 if (!root) return;

 // Етап 1: спочатку показуємо кінематографічний напис переходу раунду, а через 0.6 с — виїзд скрижалей
 if (isFreshOffer) {
   const f1 = isFinal ? names[TOUR.finalists[0]] : "";
   const f2 = isFinal ? names[TOUR.finalists[1]] : "";
   root.innerHTML = `
     <div class="tour-hub tour-intermission">
       <div class="tour-stage-header tour-hero-pop">
         <div class="tour-round-done">РАУНД ${TOUR.round} ЗАВЕРШЕНО</div>
         <h1 class="res tour-next-banner">
           ${isFinal ? `${UI_IC.swords} ФІНАЛЬНА ДУЕЛЬ 1 НА 1` : `НАСТУПНИЙ: РАУНД ${nextRoundNum}`}
         </h1>
         ${isFinal ? `<div class="tour-finalists-sub"><b>${f1}</b> проти <b>${f2}</b> · Вирішальний бій</div>` : ""}
       </div>
     </div>
   `;
   snd("thunder");
   setTimeout(() => {
     if (!TOUR) return;
     bindDraftEvents(true);
   }, 620);
 } else {
   bindDraftEvents(false);
 }
}


// ===== СИСТЕМА ЕМОЦІЙ ТА ФРАЗ (DCARD V72) =====
const EMOTES_DATA = [
  { id: "laugh", label: "Ха-ха!", sfx: "coins", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#facc15" stroke="#fef08a" stroke-width="1.6"/><path d="M10 14l3.5-2.2L15 14M26 14l-3.5-2.2L21 14" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20c1.5 6 14.5 6 16 0z" fill="#7f1d1d" stroke="#1e293b" stroke-width="1.4"/><path d="M13 24c2-1.6 8-1.6 10 0" fill="#fb7185"/><circle cx="7.5" cy="18" r="2.2" fill="#38bdf8"/><circle cx="28.5" cy="18" r="2.2" fill="#38bdf8"/></svg>` },
  { id: "angry", label: "Злість", sfx: "thud", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#ef4444" stroke="#fca5a5" stroke-width="1.6"/><path d="M10 12l6 3M26 12l-6 3" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/><circle cx="13" cy="17.5" r="2" fill="#1e293b"/><circle cx="23" cy="17.5" r="2" fill="#1e293b"/><path d="M12 25c2.5-3 9.5-3 12 0" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/></svg>` },
  { id: "cry", label: "Біль", sfx: "ice", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.6"/><path d="M11 14c1.2-1 2.8-1 4 0M21 14c1.2-1 2.8-1 4 0" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/><path d="M11.5 16v9M24.5 16v9" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/><path d="M13 25c2-2.5 8-2.5 10 0" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/></svg>` },
  { id: "thumb", label: "Гарна гра!", sfx: "heal", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#10b981" stroke="#a7f3d0" stroke-width="1.6"/><path d="M13 18v9H9v-9h4zm2 0l3.5-7.5c1-1.5 3-1 3 1V16h4.5c1.5 0 2.5 1.3 2.2 2.8l-1.2 6c-.3 1.3-1.4 2.2-2.7 2.2H15v-9z" fill="#fef08a" stroke="#064e3b" stroke-width="1.3" stroke-linejoin="round"/></svg>` },
  { id: "shock", label: "Ого!", sfx: "swap", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#f59e0b" stroke="#fde68a" stroke-width="1.6"/><circle cx="12.5" cy="15" r="3" fill="#fff" stroke="#1e293b" stroke-width="1.2"/><circle cx="12.5" cy="15" r="1.2" fill="#0f172a"/><circle cx="23.5" cy="15" r="3" fill="#fff" stroke="#1e293b" stroke-width="1.2"/><circle cx="23.5" cy="15" r="1.2" fill="#0f172a"/><ellipse cx="18" cy="24.5" rx="3.4" ry="4.4" fill="#1e293b"/></svg>` },
  { id: "skull", label: "GG", sfx: "shatter", svg: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#334155" stroke="#cbd5e1" stroke-width="1.6"/><path d="M18 7a8.5 8.5 0 0 0-8.5 8.5c0 3 1.5 5.4 3.8 6.8V26h9.4v-3.7A8.5 8.5 0 0 0 26.5 15.5 8.5 8.5 0 0 0 18 7z" fill="#f8fafc"/><circle cx="14.5" cy="16" r="2.2" fill="#0f172a"/><circle cx="21.5" cy="16" r="2.2" fill="#0f172a"/><path d="M15.5 23v3M18 23v3M20.5 23v3" stroke="#0f172a" stroke-width="1.4"/></svg>` }
];

const EMOTE_PHRASES = ["Ха-ха!", "Гарна гра!", "Ой...", "Тобі кінець!", "Пощастило!", "Дякую!"];
let EMOTES_MUTED = false;
let _lastEmoteAt = 0;
let _lastBotCombatEmoteAt = 0;
const _activeEmoteBubbles = new Map();

function getEmoteLayer() {
  let layer = $("emote-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "emote-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }
  return layer;
}

function showEmoteBubble(pIdx, content, isSvg = false, sfxName = "swap") {
  const isOnline = !!(window.NET && NET.active);
  if (!isOnline && EMOTES_MUTED && pIdx !== 0) return;
  const seat = $("p" + pIdx);
  if (!seat) return;

  const prev = _activeEmoteBubbles.get(pIdx);
  if (prev) {
    if (prev.timer) clearTimeout(prev.timer);
    if (prev.el && prev.el.parentNode) prev.el.remove();
    _activeEmoteBubbles.delete(pIdx);
  }

  const layer = getEmoteLayer();
  const r = seat.getBoundingClientRect();
  const vw = window.innerWidth || 360;
  const vh = window.innerHeight || 640;

  const b = document.createElement("div");
  b.className = "emote-bubble emote-speech" + (isSvg ? " is-svg" : " is-phrase");
  b.innerHTML = isSvg
    ? `<span class="em-svg-wrap">${content}</span><span class="em-tail" aria-hidden="true"></span>`
    : `<span class="em-txt-wrap">${String(content).replace(/</g, "&lt;")}</span><span class="em-tail" aria-hidden="true"></span>`;

  // Розумне позиціонування у фіксованому шарі поверх усього столу (без обрізання топбаром чи обертанням #world)
  let cx = r.left + r.width / 2;
  let cy = r.top - 10;
  let placement = "top";
  if (r.top < 118) {
    // Верхній суперник біля топбару — показуємо бабл збоку або під плашкою, щоб він 100% був у кадрі
    if (r.right + 96 < vw) {
      cx = r.right + 44;
      cy = Math.max(66, r.top + r.height * 0.42);
      placement = "right";
    } else if (r.left - 96 > 0) {
      cx = r.left - 44;
      cy = Math.max(66, r.top + r.height * 0.42);
      placement = "left";
    } else {
      cx = r.left + r.width / 2;
      cy = Math.min(vh - 90, r.bottom + 42);
      placement = "bottom";
    }
  }
  cx = Math.max(54, Math.min(vw - 54, cx));
  cy = Math.max(58, Math.min(vh - 58, cy));

  b.classList.add(`em-pos-${placement}`);
  b.style.left = `${cx.toFixed(1)}px`;
  b.style.top = `${cy.toFixed(1)}px`;
  layer.appendChild(b);

  if (sfxName) snd(sfxName);
  const timer = setTimeout(() => {
    if (b.parentNode) b.remove();
    if (_activeEmoteBubbles.get(pIdx)?.el === b) _activeEmoteBubbles.delete(pIdx);
  }, 2750);
  _activeEmoteBubbles.set(pIdx, { el: b, timer });
}

function handleIncomingNetEmote(ev) {
  if (!ev || !P || !P.length) return;
  const myUid = (window.DCARD_FB && DCARD_FB.uid) ? DCARD_FB.uid : "";
  // Власну емоцію ми вже миттєво відобразили локально над #p0
  if (myUid && ev.senderId && ev.senderId === myUid) return;

  let localIdx = -1;
  if (ev.senderId) {
    localIdx = P.findIndex(pl => pl.uid && pl.uid === ev.senderId);
  }
  if (localIdx < 0 && typeof ev.senderSeat === "number") {
    localIdx = P.findIndex(pl => pl.netSeat === ev.senderSeat);
  }
  if (localIdx < 0) return;

  if (ev.emoteId) {
    const em = EMOTES_DATA.find(x => x.id === ev.emoteId);
    if (em) showEmoteBubble(localIdx, em.svg, true, em.sfx);
  } else if (ev.phrase) {
    showEmoteBubble(localIdx, ev.phrase, false, "swap");
  }
}

function triggerBotEmoteReply(playerEmoteId = "") {
  if ((window.NET && NET.active) || EMOTES_MUTED || !P || P.length < 2) return;
  const liveBots = P.map((p, i) => (i > 0 && p.alive) ? i : -1).filter(i => i >= 0);
  if (!liveBots.length || Math.random() > 0.62) return;
  const botIdx = liveBots[rnd(liveBots.length)];

  // Контекстна реакція бота на емоцію гравця
  const replyMap = {
    laugh: ["angry", "shock", "laugh"],
    angry: ["laugh", "shock", "thumb"],
    cry:   ["laugh", "thumb"],
    thumb: ["thumb", "laugh"],
    shock: ["laugh", "skull"],
    skull: ["angry", "skull", "shock"]
  };
  const preferred = replyMap[playerEmoteId] || EMOTES_DATA.map(x => x.id);

  setTimeout(() => {
    if (!P[botIdx] || !P[botIdx].alive) return;
    if (Math.random() < 0.72) {
      const pickId = preferred[rnd(preferred.length)];
      const em = EMOTES_DATA.find(x => x.id === pickId) || EMOTES_DATA[rnd(EMOTES_DATA.length)];
      showEmoteBubble(botIdx, em.svg, true, em.sfx);
    } else {
      const ph = EMOTE_PHRASES[rnd(EMOTE_PHRASES.length)];
      showEmoteBubble(botIdx, ph, false, "throw");
    }
  }, 650 + rnd(550));
}

// Рідкісні контекстні реакції ботів на великий урон у бою
window.triggerBotCombatEmote = function (targetIdx, dmgVal) {
  if ((window.NET && NET.active) || EMOTES_MUTED || !P || P.length < 2) return;
  const now = Date.now();
  if (now - _lastBotCombatEmoteAt < 6500) return;
  if (Math.random() > 0.30) return;

  // Якщо бот отримав сильний удар — реагує болем/шоком/злістю
  if (targetIdx > 0 && P[targetIdx] && P[targetIdx].alive) {
    _lastBotCombatEmoteAt = now;
    const pool = dmgVal >= 30 ? ["shock", "cry", "angry"] : ["angry", "shock"];
    const em = EMOTES_DATA.find(x => x.id === pool[rnd(pool.length)]) || EMOTES_DATA[1];
    setTimeout(() => {
      if (P[targetIdx] && P[targetIdx].alive) showEmoteBubble(targetIdx, em.svg, true, em.sfx);
    }, 420);
    return;
  }

  // Якщо гравець отримав сильний удар від бота — атакувальний бот іноді піддражнює
  if (targetIdx === 0 && CU && CU.a > 0 && P[CU.a] && P[CU.a].alive) {
    _lastBotCombatEmoteAt = now;
    const botIdx = CU.a;
    const pool = ["laugh", "skull"];
    const em = EMOTES_DATA.find(x => x.id === pool[rnd(pool.length)]) || EMOTES_DATA[0];
    setTimeout(() => {
      if (P[botIdx] && P[botIdx].alive) showEmoteBubble(botIdx, em.svg, true, em.sfx);
    }, 460);
  }
};

(function initEmoteUI() {
  const fab = $("emote-fab");
  const panel = $("emote-panel");
  const svgGrid = $("em-svg-grid");
  const phrGrid = $("em-phrases-grid");
  const muteBtn = $("em-mute-btn");
  if (!fab || !panel || !svgGrid || !phrGrid) return;

  svgGrid.innerHTML = EMOTES_DATA.map(em =>
    `<button type="button" class="em-btn" data-em-id="${em.id}" title="${em.label}">${em.svg}</button>`
  ).join("");

  phrGrid.innerHTML = EMOTE_PHRASES.map(ph =>
    `<button type="button" class="em-phrase-btn" data-em-ph="${ph}">${ph}</button>`
  ).join("");

  fab.onclick = (ev) => {
    ev.stopPropagation();
    const open = panel.classList.toggle("open");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    snd("throw");
  };

  if (muteBtn) {
    muteBtn.onclick = (ev) => {
      ev.stopPropagation();
      EMOTES_MUTED = !EMOTES_MUTED;
      muteBtn.classList.toggle("muted", EMOTES_MUTED);
      muteBtn.textContent = EMOTES_MUTED ? "Боти: ВИМК" : "Боти: ВКЛ";
      snd("throw");
    };
  }

  svgGrid.onclick = (ev) => {
    const btn = ev.target.closest("[data-em-id]");
    if (!btn) return;
    const now = Date.now();
    if (now - _lastEmoteAt < 1000) return;
    _lastEmoteAt = now;
    const em = EMOTES_DATA.find(x => x.id === btn.dataset.emId);
    if (!em) return;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    showEmoteBubble(0, em.svg, true, em.sfx);
    if (window.NET && NET.active && window.DCARD_NET && typeof DCARD_NET.publishEmote === "function") {
      DCARD_NET.publishEmote({ emoteId: em.id });
    } else {
      triggerBotEmoteReply(em.id);
    }
  };

  phrGrid.onclick = (ev) => {
    const btn = ev.target.closest("[data-em-ph]");
    if (!btn) return;
    const now = Date.now();
    if (now - _lastEmoteAt < 1000) return;
    _lastEmoteAt = now;
    const phrase = btn.dataset.emPh || "";
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    showEmoteBubble(0, phrase, false, "swap");
    if (window.NET && NET.active && window.DCARD_NET && typeof DCARD_NET.publishEmote === "function") {
      DCARD_NET.publishEmote({ phrase });
    } else {
      triggerBotEmoteReply("");
    }
  };

  document.addEventListener("click", (ev) => {
    if (panel.classList.contains("open") && !panel.contains(ev.target) && ev.target !== fab && !fab.contains(ev.target)) {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
    }
  });

  // Видимість кнопки емоцій тепер синхронізується подієво через syncBattleChrome() без фонового setInterval
  if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
})();

// ===== МІСТ ІНТЕГРАЦІЇ З МОДУЛЕМ РЕЙТИНГУ (DCARD/js/ranked.js) =====
function renderOriginalBattleCardHtml(card) {
  if (!card || !card.t) return "";
  const savedArena = CUR_ARENA;
  CUR_ARENA = null;
  try {
    const c = {
      t: String(card.t),
      r: Math.max(0, Math.min(4, Math.floor(Number(card.r) || 0)))
    };
    const sp = isSp(c.t);
    const col = sp ? "#f59e0b" : (R[c.r] ? R[c.r].c : "#3fb950");
    const tCls = "kboavqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωБДГПЦЖШЮФЙИЧЩЯЇЛЄҐΧ".includes(c.t)
      ? "d"
      : HEAL_CARDS.includes(c.t)
        ? "h"
        : (BASE[c.t] || c.t);
    const cls = "card r" + c.r + " t" + tCls +
      ("kbrovncN9ξωΩΨΠЄҐΧчшщ".includes(c.t) ? " leg leg-" + c.t : "") +
      (c.t === "0" ? " midas-card" : "") +
      (sp ? " spec" : "") +
      (c.t === "i" ? " ice" : "");
    return `<div class="${cls}" style="--c:${col}">${buildCardInnerHtml(c, 100, false, sp)}</div>`;
  } finally {
    CUR_ARENA = savedArena;
  }
}

window.DCARD_RANKED_BRIDGE = {
  DMG_CARDS_ALL: Array.from(new Set(["p", ...Array.from(DMG_CARDS_ALL)])).filter(ch => !isSp(ch)),
  HEAL_CARDS: Array.from(new Set(Array.from(HEAL_CARDS))).filter(ch => !isSp(ch)),
  SPEC_POOL: Array.isArray(SPEC_POOL) ? SPEC_POOL.slice() : [],
  val0,
  cardLabel,
  cardEffectMeta,
  DESC,
  getProfile: () => PROFILE,
  saveProfile,
  renderMenu: (t = "") => renderBentoHub(t),
  snd,
  esc: cxEscHtml,
  startRankedMatch,
  getCardVariants,
  renderBattleCardHtml: renderOriginalBattleCardHtml
};
