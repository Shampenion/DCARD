/* ==========================================================================
   DCARD V71+ — CLOUD PROFILE, GOOGLE SIGN-IN, MATCH HISTORY & HALL OF FAME
   Оновлено: повна синхронізація косметики/статистики/боїв у Залу Слави,
   візуальні плашки та титули в рейтингу + клікабельний перегляд профілю гравця.
   ========================================================================== */
(function () {
  "use strict";

  let _saveTimer = null;
  let _syncingFromCloud = false;
  let _lastCloudSyncAt = 0;

  function safeObj(v) {
    return (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
  }

  function safeArr(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === "object") return Object.values(v);
    return [];
  }

  function uniqArr(a, b) {
    return Array.from(new Set([...safeArr(a), ...safeArr(b)]));
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveAvatarIdx(p) {
    if (typeof AVATARS !== "undefined" && p && p.avatarId) {
      const idx = AVATARS.findIndex(a => a.id === p.avatarId);
      if (idx >= 0) return idx;
    }
    const raw = Number(p && p.crest) || 0;
    if (typeof AV_SVG !== "undefined" && AV_SVG[raw]) return raw;
    return 0;
  }

  function resolveBannerIdx(p) {
    if (typeof PL_BANNERS !== "undefined" && p && p.bannerId) {
      const idx = PL_BANNERS.findIndex(b => b.id === p.bannerId);
      if (idx >= 0) return idx;
    }
    const raw = Number(p && p.banner) || 0;
    if (typeof PL_BANNERS !== "undefined" && PL_BANNERS[raw]) return raw;
    return 0;
  }

  function mergeProfiles(localP, cloudP) {
    if (!cloudP || typeof cloudP !== "object") return localP;
    const mergedStars = Object.assign({}, safeObj(localP.campaignStars));
    const cStars = safeObj(cloudP.campaignStars);
    Object.keys(cStars).forEach((k) => {
      mergedStars[k] = Math.max(Number(mergedStars[k]) || 0, Number(cStars[k]) || 0);
    });

    const mergedStars2 = Object.assign({}, safeObj(localP.campaign2Stars));
    const cStars2 = safeObj(cloudP.campaign2Stars);
    Object.keys(cStars2).forEach((k) => {
      mergedStars2[k] = Math.max(Number(mergedStars2[k]) || 0, Number(cStars2[k]) || 0);
    });

    const mergedStars3 = Object.assign({}, safeObj(localP.campaign3Stars));
    const cStars3 = safeObj(cloudP.campaign3Stars);
    Object.keys(cStars3).forEach((k) => {
      mergedStars3[k] = Math.max(Number(mergedStars3[k]) || 0, Number(cStars3[k]) || 0);
    });

    const sanitizeUsage = (obj) => {
      const clean = {};
      Object.entries(safeObj(obj)).forEach(([k, v]) => {
        const t = k.split(":")[0];
        if (t && typeof NAMES !== "undefined" && NAMES[t]) {
          clean[k] = Number(v) || 0;
        }
      });
      return clean;
    };
    const mergedUsage = sanitizeUsage(localP.cardUsage);
    const cUsage = sanitizeUsage(cloudP.cardUsage);
    Object.keys(cUsage).forEach((k) => {
      mergedUsage[k] = Math.max(Number(mergedUsage[k]) || 0, Number(cUsage[k]) || 0);
    });

    const localHist = safeArr(localP.history);
    const cloudHist = safeArr(cloudP.history);
    const histMap = new Map();
    [...localHist, ...cloudHist].forEach((h) => {
      if (h && h.ts) histMap.set(String(h.ts) + "_" + (h.mode || ""), h);
    });
    const mergedHist = Array.from(histMap.values())
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .slice(0, 15);

    const cloudWins = Number(cloudP.wins) || 0;
    const localWins = Number(localP.wins) || 0;
    const cloudTr = Number(cloudP.trophies) || 0;
    const localTr = Number(localP.trophies) || 0;
    const preferCloudMeta = (Number(cloudP.updatedAt) || 0) > (Number(localP.updatedAt) || 0) || (localP.name === "ТИ" && cloudP.name && cloudP.name !== "ТИ");

    const localTok = safeObj(localP.tokens);
    const cloudTok = safeObj(cloudP.tokens);
    const hasCloudTok = Object.keys(cloudTok).length > 0;
    const hasLocalTok = Object.keys(localTok).length > 0;
    const useCloudTok = hasCloudTok && (!hasLocalTok || (Number(cloudP.updatedAt) || 0) >= (Number(localP.updatedAt) || 0));
    const srcTok = useCloudTok ? cloudTok : localTok;
    const mergedTokens = {
      common: Math.max(0, Math.floor(Number(srcTok.common) || 0)),
      rare: Math.max(0, Math.floor(Number(srcTok.rare) || 0)),
      epic: Math.max(0, Math.floor(Number(srcTok.epic) || 0)),
      mythic: Math.max(0, Math.floor(Number(srcTok.mythic) || 0)),
      legendary: Math.max(0, Math.floor(Number(srcTok.legendary) || 0))
    };

    const localInv = safeObj(localP.caseInventory);
    const cloudInv = safeObj(cloudP.caseInventory);
    const hasCloudInv = Object.keys(cloudInv).length > 0;
    const hasLocalInv = Object.keys(localInv).length > 0;
    const useCloudInv = hasCloudInv && (!hasLocalInv || (Number(cloudP.updatedAt) || 0) >= (Number(localP.updatedAt) || 0));
    const srcInv = useCloudInv ? cloudInv : localInv;
    const mergedInv = {
      common: Math.max(0, Math.floor(Number(srcInv.common) || 0)),
      rare: Math.max(0, Math.floor(Number(srcInv.rare) || 0)),
      epic: Math.max(0, Math.floor(Number(srcInv.epic) || 0)),
      mythic: Math.max(0, Math.floor(Number(srcInv.mythic) || 0)),
      legendary: Math.max(0, Math.floor(Number(srcInv.legendary) || 0))
    };

    const mergedCrest = preferCloudMeta
      ? resolveAvatarIdx(cloudP)
      : resolveAvatarIdx(localP);
    const mergedBanner = preferCloudMeta
      ? resolveBannerIdx(cloudP)
      : resolveBannerIdx(localP);
    const mergedAvObj = (typeof AVATARS !== "undefined" && AVATARS[mergedCrest]) ? AVATARS[mergedCrest] : null;
    const mergedBnObj = (typeof PL_BANNERS !== "undefined" && PL_BANNERS[mergedBanner]) ? PL_BANNERS[mergedBanner] : null;

    return {
      name: preferCloudMeta ? String(cloudP.name || localP.name || "ТИ").slice(0, 14) : String(localP.name || "ТИ").slice(0, 14),
      crest: mergedCrest,
      avatarId: mergedAvObj ? mergedAvObj.id : (localP.avatarId || "crown"),
      banner: mergedBanner,
      bannerId: mergedBnObj ? mergedBnObj.id : (localP.bannerId || "obsidian"),
      profileBanner: preferCloudMeta && typeof cloudP.profileBanner === "string" ? cloudP.profileBanner : (localP.profileBanner || "default"),
      avatarFrame: preferCloudMeta && typeof cloudP.avatarFrame === "string" ? cloudP.avatarFrame : (localP.avatarFrame || "none"),
      cardBack: preferCloudMeta && typeof cloudP.cardBack === "string" ? cloudP.cardBack : (localP.cardBack || "classic"),
      activeTitle: preferCloudMeta && typeof cloudP.activeTitle === "string" ? cloudP.activeTitle : (localP.activeTitle || ""),
      tokens: mergedTokens,
      caseInventory: mergedInv,
      ownedCosmetics: uniqArr(localP.ownedCosmetics, cloudP.ownedCosmetics),
      wins: Math.max(localWins, cloudWins),
      games: Math.max(Number(localP.games) || 0, Number(cloudP.games) || 0),
      streak: (Number(cloudP.updatedAt) || 0) > (Number(localP.updatedAt) || 0) ? (Number(cloudP.streak) || 0) : (Number(localP.streak) || 0),
      bestHit: Math.max(Number(localP.bestHit) || 0, Number(cloudP.bestHit) || 0),
      cardUsage: mergedUsage,
      campaignMaxLvl: Math.max(Number(localP.campaignMaxLvl) || 1, Number(cloudP.campaignMaxLvl) || 1),
      campaignCleared: uniqArr(localP.campaignCleared, cloudP.campaignCleared),
      campaignStars: mergedStars,
      campaignRewards: uniqArr(localP.campaignRewards, cloudP.campaignRewards),
      campaignChestsClaimed: uniqArr(localP.campaignChestsClaimed, cloudP.campaignChestsClaimed),
      campaign2MaxLvl: Math.max(Number(localP.campaign2MaxLvl) || 1, Number(cloudP.campaign2MaxLvl) || 1),
      campaign2Cleared: uniqArr(localP.campaign2Cleared, cloudP.campaign2Cleared),
      campaign2Stars: mergedStars2,
      campaign2Rewards: uniqArr(localP.campaign2Rewards, cloudP.campaign2Rewards),
      campaign2ChestsClaimed: uniqArr(localP.campaign2ChestsClaimed, cloudP.campaign2ChestsClaimed),
      campaign3MaxLvl: Math.max(Number(localP.campaign3MaxLvl) || 1, Number(cloudP.campaign3MaxLvl) || 1),
      campaign3Cleared: uniqArr(localP.campaign3Cleared, cloudP.campaign3Cleared),
      campaign3Stars: mergedStars3,
      campaign3Rewards: uniqArr(localP.campaign3Rewards, cloudP.campaign3Rewards),
      campaign3ChestsClaimed: uniqArr(localP.campaign3ChestsClaimed, cloudP.campaign3ChestsClaimed),
      trophies: Math.max(localTr, cloudTr),
      claimedRewards: uniqArr(localP.claimedRewards, cloudP.claimedRewards),
      history: mergedHist,
      updatedAt: Math.max(Number(localP.updatedAt) || 0, Number(cloudP.updatedAt) || 0, Date.now())
    };
  }

  function buildLeaderboardEntry() {
    if (typeof PROFILE === "undefined") return null;
    const autoRank = PROFILE.wins >= 15 ? "Чемпіон Олімпу" : PROFILE.wins >= 7 ? "Ветеран Арени" : PROFILE.wins >= 2 ? "Загартований Дуелянт" : "Шукач Слави";
    const crestIdx = Number(PROFILE.crest) || 0;
    const bannerIdx = Number(PROFILE.banner) || 0;
    const avObj = (typeof AVATARS !== "undefined" && AVATARS[crestIdx]) ? AVATARS[crestIdx] : null;
    const bnObj = (typeof PL_BANNERS !== "undefined" && PL_BANNERS[bannerIdx]) ? PL_BANNERS[bannerIdx] : null;
    const activeTitle = PROFILE.activeTitle || autoRank;
    const titleMeta = (window.DCARD_MARKET && PROFILE.activeTitle) ? window.DCARD_MARKET.getTitleMeta(PROFILE.activeTitle) : null;
    const favCard = typeof getFavoriteCard === "function" ? getFavoriteCard() : { t: "d", r: 3 };
    const recentHistory = Array.isArray(PROFILE.history) ? PROFILE.history.slice(0, 8) : [];

    return {
      name: (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim().slice(0, 14) : "Дуелянт",
      crest: crestIdx,
      avatarId: avObj ? avObj.id : "crown",
      banner: bannerIdx,
      bannerId: bnObj ? bnObj.id : "obsidian",
      profileBanner: PROFILE.profileBanner || "default",
      avatarFrame: PROFILE.avatarFrame || "none",
      cardBack: PROFILE.cardBack || "classic",
      trophies: Math.max(0, Number(PROFILE.trophies) || 0),
      wins: Math.max(0, Number(PROFILE.wins) || 0),
      games: Math.max(0, Number(PROFILE.games) || 0),
      streak: Math.max(0, Number(PROFILE.streak) || 0),
      bestHit: Math.max(0, Number(PROFILE.bestHit) || 0),
      favCard: { t: favCard.t || "d", r: Number(favCard.r) || 0 },
      title: activeTitle,
      titleId: titleMeta ? titleMeta.id : "",
      titleColor: titleMeta ? titleMeta.color : "",
      history: recentHistory,
      isGoogle: !!(window.DCARD_FB && DCARD_FB.isGoogle),
      updatedAt: Date.now()
    };
  }

  async function pullFromCloud() {
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.uid || typeof PROFILE === "undefined") return;
    try {
      const snap = await DCARD_FB.db.ref(`users/${DCARD_FB.uid}/profile`).once("value");
      const cloudP = snap.val();
      if (cloudP) {
        _syncingFromCloud = true;
        const merged = mergeProfiles(PROFILE, cloudP);
        Object.assign(PROFILE, merged);
        if ("campaignWeapons" in PROFILE) delete PROFILE.campaignWeapons;
        try { localStorage.setItem(PROFILE_KEY, JSON.stringify(PROFILE)); } catch (_) {}
        _syncingFromCloud = false;
        _lastCloudSyncAt = Date.now();
        if (typeof renderBentoHub === "function" && $("ov") && $("ov").style.display !== "none" && !TOUR) {
          renderBentoHub();
        }
        if ($("profile-ov") && $("profile-ov").classList.contains("open") && typeof renderProfileModal === "function") {
          renderProfileModal();
        }
      }
      await pushToCloudNow();
    } catch (err) {
      console.warn("[DCARD_CLOUD] pull error:", err);
    }
  }

  async function pushToCloudNow() {
    if (_syncingFromCloud) return;
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.uid || typeof PROFILE === "undefined") return;
    try {
      PROFILE.updatedAt = Date.now();
      const payload = JSON.parse(JSON.stringify(PROFILE));
      if ("campaignWeapons" in payload) delete payload.campaignWeapons;
      if (payload.cardUsage && typeof payload.cardUsage === "object" && typeof NAMES !== "undefined") {
        const cleanUsage = {};
        Object.entries(payload.cardUsage).forEach(([k, v]) => {
          const t = k.split(":")[0];
          if (t && NAMES[t]) cleanUsage[k] = Number(v) || 0;
        });
        payload.cardUsage = cleanUsage;
      }
      if (!Array.isArray(payload.history)) payload.history = [];
      payload.history = payload.history.slice(0, 15);
      await DCARD_FB.db.ref(`users/${DCARD_FB.uid}/profile`).set(payload);
      const lb = buildLeaderboardEntry();
      if (lb) {
        await DCARD_FB.db.ref(`leaderboard/${DCARD_FB.uid}`).set(lb);
      }
      _lastCloudSyncAt = Date.now();
    } catch (err) {
      console.warn("[DCARD_CLOUD] push error:", err);
    }
  }

  function scheduleSave() {
    if (_syncingFromCloud) return;
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(() => { pushToCloudNow(); }, 900);
  }

  function recordMatch(entry) {
    if (typeof PROFILE === "undefined") return;
    if (!Array.isArray(PROFILE.history)) PROFILE.history = [];
    const rec = {
      ts: Date.now(),
      mode: String(entry.mode || "Дуель"),
      won: !!entry.won,
      delta: Number(entry.delta) || 0,
      arena: String(entry.arena || "Арена"),
      foes: Array.isArray(entry.foes) ? entry.foes.slice(0, 3) : []
    };
    PROFILE.history.unshift(rec);
    if (PROFILE.history.length > 15) PROFILE.history = PROFILE.history.slice(0, 15);
    if (typeof saveProfile === "function") saveProfile();
  }

  async function signInWithGoogle() {
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.auth) {
      alert("Немає з'єднання з сервером Firebase.");
      return;
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      const cur = DCARD_FB.auth.currentUser;
      if (cur && cur.isAnonymous) {
        try {
          await cur.linkWithPopup(provider);
        } catch (linkErr) {
          if (linkErr && (linkErr.code === "auth/credential-already-in-use" || linkErr.code === "auth/email-already-in-use")) {
            await DCARD_FB.auth.signInWithPopup(provider);
          } else {
            throw linkErr;
          }
        }
      } else {
        await DCARD_FB.auth.signInWithPopup(provider);
      }
      if (typeof snd === "function") snd("swap");
      await pullFromCloud();
    } catch (err) {
      if (err && err.code === "auth/popup-closed-by-user") return;
      console.warn("[DCARD_CLOUD] Google sign-in error:", err);
      alert("Помилка входу через Google: " + (err && err.message ? err.message : "спробуй ще раз"));
    }
  }

  async function signOutGoogle() {
    if (!window.DCARD_FB || !DCARD_FB.auth) return;
    try {
      await DCARD_FB.auth.signOut();
      if (typeof snd === "function") snd("throw");
    } catch (err) {
      console.warn("[DCARD_CLOUD] Sign-out error:", err);
    }
  }

  function renderProfileCloudCardHtml() {
    const fb = window.DCARD_FB;
    const online = !!(fb && fb.ok && fb.uid);
    const isG = !!(fb && fb.isGoogle && fb.user);
    const email = isG && fb.user.email ? fb.user.email : "";
    const refreshSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5M20 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    return `
      <div class="cloud-slim-bar ${isG ? "is-linked" : ""}">
        <span class="cloud-dot ${online ? "on" : "off"}" title="${online ? "Онлайн" : "Офлайн"}"></span>
        <span class="cloud-slim-email">${isG ? escHtml(email || "Google") : (online ? "Гостьова сесія" : "Офлайн")}</span>
        <div class="cloud-slim-acts">
          ${isG
            ? `<button type="button" class="cloud-ico-btn" id="btn-cloud-sync" title="Оновити" aria-label="Оновити">${refreshSvg}</button>
               <button type="button" class="cloud-ico-btn is-danger" id="btn-cloud-signout" title="Вийти" aria-label="Вийти">${UI_IC.exit}</button>`
            : `<button type="button" class="cloud-google-slim" id="btn-cloud-google">${UI_IC.google} Google</button>`
          }
        </div>
      </div>
    `;
  }

  function renderHistoryListHtml(histArr, emptyMsg = "Історія боїв поки порожня.") {
    const hist = safeArr(histArr);
    const rows = hist.length
      ? hist.slice(0, 8).map((h) => {
          const d = new Date(h.ts || Date.now());
          const tm = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
          const deltaNum = Number(h.delta) || 0;
          const deltaTxt = deltaNum > 0 ? `+${deltaNum}` : deltaNum < 0 ? `${deltaNum}` : "";
          return `
            <div class="hist-row hist-compact ${h.won ? "win" : "lose"}">
              <span class="hist-badge">${h.won ? UI_IC.trophy : UI_IC.skull}</span>
              <b class="hist-mode">${escHtml(h.mode || "Дуель")}</b>
              <div class="hist-right">
                ${deltaTxt ? `<b class="hist-delta ${deltaNum > 0 ? "pos" : "neg"}">${deltaTxt} ${UI_IC.trophy}</b>` : ""}
                <small>${tm}</small>
              </div>
            </div>
          `;
        }).join("")
      : `<div class="hist-empty">${escHtml(emptyMsg)}</div>`;

    return `
      <div class="prof-hist-block">
        <div class="set-sec-lbl">${UI_IC.history} ОСТАННІ БОЇ</div>
        <div class="hist-list">${rows}</div>
      </div>
    `;
  }

  function renderProfileHistoryHtml() {
    const hist = (typeof PROFILE !== "undefined" && Array.isArray(PROFILE.history)) ? PROFILE.history : [];
    return renderHistoryListHtml(hist);
  }

  function bindProfileCloudEvents() {
    const gBtn = $("btn-cloud-google");
    if (gBtn) gBtn.onclick = () => signInWithGoogle();
    const outBtn = $("btn-cloud-signout");
    if (outBtn) outBtn.onclick = () => signOutGoogle();
    const syncBtn = $("btn-cloud-sync");
    if (syncBtn) syncBtn.onclick = async () => {
      syncBtn.disabled = true;
      await pullFromCloud();
      syncBtn.disabled = false;
      if (typeof snd === "function") snd("swap");
    };
  }

  // ===== ПЕРЕГЛЯД ПРОФІЛЮ ІНШОГО ГРАВЦЯ (ТІЛЬКИ ДЛЯ ЧИТАННЯ З ЗАЛИ СЛАВИ) =====
  function openPlayerInspectModal(p, rankNum = null) {
    if (!p) return;
    if (typeof snd === "function") snd("swap");
    let modal = $("lb-inspect-ov");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "lb-inspect-ov";
      modal.className = "lb-inspect-ov";
      document.body.appendChild(modal);
    }

    const mkt = window.DCARD_MARKET || null;
    const crestIdx = resolveAvatarIdx(p);
    const bannerIdx = resolveBannerIdx(p);
    const pb = mkt ? mkt.getProfileBannerById(p.profileBanner || "default") : null;
    const fr = mkt ? mkt.getAvatarFrameById(p.avatarFrame || "none") : null;
    const lg = typeof getLeagueForTrophies === "function" ? getLeagueForTrophies(p.trophies || 0) : null;
    const titleName = p.title || "Шукач Слави";
    const titleCol = p.titleColor || (mkt ? mkt.getTitleColor(titleName) : "") || "#fde047";
    const wins = Math.max(0, Number(p.wins) || 0);
    const games = Math.max(wins, Number(p.games) || 0);
    const winRate = games > 0 ? Math.round((wins / games) * 100) : 0;
    const streak = Math.max(0, Number(p.streak) || 0);
    const bestHit = Math.max(0, Number(p.bestHit) || 0);

    const rawFav = (p.favCard && p.favCard.t) ? p.favCard : { t: "d", r: 3 };
    const fav = (typeof NAMES !== "undefined" && NAMES[rawFav.t]) ? rawFav : { t: "d", r: 3 };
    const favName = typeof cardName === "function" ? cardName(fav) : "Клинок";
    const favIcon = typeof iconFor === "function" ? iconFor(fav) : "";
    const favCol = (typeof R !== "undefined" && R[fav.r] && R[fav.r].c) ? R[fav.r].c : "#fbbf24";

    const shieldHtml = typeof buildPlayerPlaqueHtml === "function"
      ? buildPlayerPlaqueHtml({
          id: "lb-insp-plaque",
          nick: p.name || "Дуелянт",
          crestIdx,
          bannerIdx,
          frameId: p.avatarFrame || "none",
          hpText: `100 ${UI_IC.heart} · 10 ${UI_IC.card}`,
          isMenuPreview: true,
          readOnly: true
        })
      : "";

    const histHtml = renderHistoryListHtml(p.history, "Історія останніх боїв цього дуелянта поки порожня.");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    modal.innerHTML = `
      <div class="set-modal prof-modal lb-inspect-modal">
        <div class="set-head">
          <div class="set-title-wrap">
            <span class="set-ico-box">${UI_IC.shield}</span>
            <div>
              <div class="set-title">ПРОФІЛЬ ДУЕЛЯНТА${rankNum ? ` · #${rankNum}` : ""}</div>
              <div class="set-sub">Перегляд картки гравця із Зали Слави</div>
            </div>
          </div>
          <button type="button" class="set-close-x" id="lb-insp-close" title="Закрити">${UI_IC.close}</button>
        </div>

        <div class="set-body prof-modal-body">
          <div class="prof-hero-row">
            <div class="dock-live-plaque-wrap">
              ${shieldHtml}
            </div>
            <div class="prof-hero-meta">
              <div class="prof-badges-line">
                <div class="prof-rank-pill" style="color:${titleCol};border-color:${titleCol}">${UI_IC.diamond} ${escHtml(titleName)}</div>
                ${lg ? `<div class="prof-league-mini is-readonly" style="--lg-col:${lg.color}">${lg.icon()}<span>${p.trophies || 0} ${UI_IC.trophy} · ${lg.name}</span></div>` : ""}
              </div>

              <div class="prof-pill-preview-wrap">
                <div class="prof-pill-preview ${pb ? pb.fxClass || "" : ""}" style="--pb-bg:${pb ? pb.bg : ""};--pb-border:${pb ? pb.border : ""}">
                  <span class="hpp-av-wrap">
                    <span class="hpp-av">${(typeof AV_SVG !== "undefined" && AV_SVG[crestIdx]) ? AV_SVG[crestIdx] : ""}</span>
                    <span>${fr ? fr.renderSvg() : ""}</span>
                  </span>
                  <span class="hpp-info">
                    <b class="hpp-nick">${escHtml(p.name || "Дуелянт")}</b>
                    <small class="hpp-sub" style="color:${titleCol}">${UI_IC.swords} ${wins} перемог · ${escHtml(titleName)}</small>
                  </span>
                </div>
              </div>

              <div class="prof-stats-grid-4">
                <div class="dock-stat">
                  <span class="ds-lbl">Перемоги</span>
                  <b class="ds-val">${wins} <small>(${winRate}%)</small></b>
                </div>
                <div class="dock-stat">
                  <span class="ds-lbl">Серія</span>
                  <b class="ds-val">${UI_IC.fire} ${streak}</b>
                </div>
                <div class="dock-stat">
                  <span class="ds-lbl">Макс. удар</span>
                  <b class="ds-val">${bestHit > 0 ? "−" + bestHit : "—"}</b>
                </div>
                <div class="dock-stat fav-stat" style="--fav-c:${favCol}">
                  <span class="ds-lbl">Улюблена</span>
                  <b class="ds-val ds-fav">${favIcon}<span>${escHtml(favName)}</span></b>
                </div>
              </div>
            </div>
          </div>

          ${histHtml}
        </div>
      </div>
    `;

    const closeInspect = () => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      if (typeof snd === "function") snd("throw");
    };
    modal.onclick = (ev) => { if (ev.target === modal) closeInspect(); };
    const cl = $("lb-insp-close");
    if (cl) cl.onclick = closeInspect;
  }

  // ===== ЗАЛА СЛАВИ (ГЛОБАЛЬНИЙ ТОП-50 ІЗ ПЛАШКАМИ, ТИТУЛАМИ ТА ПЕРЕГЛЯДОМ ПРОФІЛІВ) =====
  async function openLeaderboardModal() {
    const ov = $("leaderboard-ov");
    if (!ov) return;
    if (typeof snd === "function") snd("throw");
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("show");
    ov.innerHTML = `
      <div class="set-modal lb-modal">
        <div class="set-head">
          <div class="set-title-wrap">
            <span class="set-ico-box">${UI_IC.trophy}</span>
            <div>
              <div class="set-title">ЗАЛА СЛАВИ</div>
              <div class="set-sub">Глобальний рейтинг дуелянтів DCARD · Натисни на гравця для перегляду профілю</div>
            </div>
          </div>
          <button type="button" class="set-close-x" id="lb-close" title="Закрити (Esc)">${UI_IC.close}</button>
        </div>
        <div class="set-body lb-body" id="lb-body">
          <div class="lb-loading">${UI_IC.sparkle} Завантаження рейтингу Олімпу...</div>
        </div>
      </div>
    `;
    ov.onclick = (ev) => { if (ev.target === ov) closeLeaderboardModal(); };
    if ($("lb-close")) $("lb-close").onclick = closeLeaderboardModal;

    await (window.DCARD_FB ? DCARD_FB.whenReady() : Promise.resolve());
    const body = $("lb-body");
    if (!body) return;

    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) {
      body.innerHTML = `<div class="lb-empty">Немає підключення до сервера. Перевір інтернет і спробуй ще раз.</div>`;
      return;
    }

    try {
      await pushToCloudNow();
      const snap = await DCARD_FB.db.ref("leaderboard").orderByChild("trophies").limitToLast(50).once("value");
      const raw = snap.val() || {};
      const list = Object.keys(raw).map((uid) => Object.assign({ uid }, raw[uid]));
      list.sort((a, b) => (b.trophies - a.trophies) || (b.wins - a.wins));

      if (!list.length) {
        body.innerHTML = `<div class="lb-empty">Зала Слави ще порожня — стань першим чемпіоном!</div>`;
        return;
      }

      const myUid = DCARD_FB.uid;
      const mkt = window.DCARD_MARKET || null;

      body.innerHTML = `
        <div class="lb-list">
          ${list.map((p, idx) => {
            const rank = idx + 1;
            const isMe = p.uid === myUid;
            const crestIdx = resolveAvatarIdx(p);
            const rawAv = (typeof AV_SVG !== "undefined" && AV_SVG[crestIdx]) ? AV_SVG[crestIdx] : "";
            const av = (rawAv && window.uniquifySvgIds) ? window.uniquifySvgIds(rawAv) : rawAv;
            const lg = typeof getLeagueForTrophies === "function" ? getLeagueForTrophies(p.trophies || 0) : null;
            const rankCls = rank === 1 ? "top1" : rank === 2 ? "top2" : rank === 3 ? "top3" : "";

            // Фон рядка беремо з активної плашки профілю (або щита бою)
            const pb = mkt ? mkt.getProfileBannerById(p.profileBanner || "default") : null;
            const bnObj = (typeof PL_BANNERS !== "undefined") ? PL_BANNERS[resolveBannerIdx(p)] : null;
            const rowBg = (pb && pb.id !== "default")
              ? pb.bg
              : (bnObj && bnObj.preview)
                ? bnObj.preview
                : (pb ? pb.bg : "");
            const rowBorder = (pb && pb.id !== "default") ? pb.border : "";
            const rowFx = (pb && pb.id !== "default") ? (pb.fxClass || "") : "";
            const fr = (mkt && p.avatarFrame && p.avatarFrame !== "none") ? mkt.getAvatarFrameById(p.avatarFrame) : null;

            const titleName = p.title || "Шукач Слави";
            const titleCol = p.titleColor || (mkt ? mkt.getTitleColor(titleName) : "") || "#cbd5e1";

            return `
              <button type="button" class="lb-row is-clickable ${rankCls} ${isMe ? "is-me" : ""} ${rowFx}"
                      data-lb-idx="${idx}"
                      style="${rowBg ? `--lb-bg:${rowBg};` : ""}${rowBorder ? `--lb-border:${rowBorder};` : ""}">
                <span class="lb-bg-scrim" aria-hidden="true"></span>
                <div class="lb-rank">${rank <= 3 ? UI_IC.crown : ""}<span>#${rank}</span></div>
                <div class="lb-av-wrap">
                  <div class="lb-av">${av}</div>
                  ${fr ? fr.renderSvg() : ""}
                </div>
                <div class="lb-info">
                  <div class="lb-name-line">
                    <b>${escHtml(p.name || "Дуелянт")}${isMe ? ' <em class="lb-you">ТИ</em>' : ""}</b>
                    ${lg ? `<span class="lb-league-tag" style="--lg-c:${lg.color}">${lg.name}</span>` : ""}
                  </div>
                  <div class="lb-sub-line">
                    <span class="lb-title-badge" style="--ttl-c:${titleCol}">${UI_IC.diamond} ${escHtml(titleName)}</span>
                    <span class="lb-wins-txt">${UI_IC.swords} ${p.wins || 0} перемог</span>
                  </div>
                </div>
                <div class="lb-tr">
                  <b>${p.trophies || 0} ${UI_IC.trophy}</b>
                  ${p.streak >= 2 ? `<small>${UI_IC.fire} ${p.streak}</small>` : ""}
                </div>
              </button>
            `;
          }).join("")}
        </div>
      `;

      body.querySelectorAll("[data-lb-idx]").forEach((rowBtn) => {
        rowBtn.onclick = () => {
          const i = parseInt(rowBtn.getAttribute("data-lb-idx"), 10);
          if (!Number.isNaN(i) && list[i]) {
            openPlayerInspectModal(list[i], i + 1);
          }
        };
      });
    } catch (err) {
      console.warn("[DCARD_CLOUD] Leaderboard load error:", err);
      body.innerHTML = `<div class="lb-empty">Не вдалося завантажити рейтинг: ${err && err.message ? err.message : "помилка доступу"}</div>`;
    }
  }

  function closeLeaderboardModal() {
    const ov = $("leaderboard-ov");
    if (!ov) return;
    ov.classList.remove("show");
    ov.setAttribute("aria-hidden", "true");
    const insp = $("lb-inspect-ov");
    if (insp) {
      insp.classList.remove("open");
      insp.setAttribute("aria-hidden", "true");
    }
  }

  window.addEventListener("dcard:auth", () => {
    pullFromCloud();
  });

  window.DCARD_CLOUD = {
    scheduleSave,
    pushToCloudNow,
    pullFromCloud,
    recordMatch,
    signInWithGoogle,
    signOutGoogle,
    renderProfileCloudCardHtml,
    renderProfileHistoryHtml,
    bindProfileCloudEvents,
    openLeaderboardModal,
    closeLeaderboardModal,
    openPlayerInspectModal
  };
})();
