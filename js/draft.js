/* ==========================================================================
   DCARD V85 — «ВИБІР МОЙР» (ПЕРЕХРЕСНИЙ ДРАФТ: 6 ШКОДИ + 3 ЛІКУВАННЯ + 1 СПЕЦ)
   Підтримка 2..6 гравців (Офлайн боти 1×1 / 3 гравці + Онлайн Firebase 2..6)
   6 кроків -> повний комплект 10 карт: 6 шкоди + 3 лікування + 1 спецкарта
   ========================================================================== */
(function () {
  "use strict";

  const STEP_MS = 10000;
  const TOTAL_STEPS = 6;
  const DRAFT_ARENAS = ["classic", "permafrost", "forest", "swamp", "colosseum", "forge", "eclipse", "astral"];
  const POISON_BLEED_KEYS = "pPμЦЄ";

  // Опис кожного з 6 строго типізованих кроків (повний комплект 10 карт: 6 + 3 + 1)
  const STEP_META = {
    1: { kind: "dmg",  cross: true,  label: "ШКОДА",           sub: "Перехресна пара шкоди (Зелена / Синя)" },
    2: { kind: "heal", cross: true,  label: "ЛІКУВАННЯ",       sub: "Перехресна пара лікування (Зелена / Синя / Фіолетова)" },
    3: { kind: "dmg",  cross: true,  label: "ШКОДА",           sub: "Перехресна пара шкоди (Синя / Фіолетова)" },
    4: { kind: "dmg",  cross: true,  label: "ШКОДА",           sub: "Перехресна пара шкоди (Фіолетова / Червона / Легендарна)" },
    5: { kind: "heal", cross: false, label: "КОЗИР ЛІКУВАННЯ", sub: "3-тє лікування (Фіолетова / Червона / Легендарна) — друга згорає" },
    6: { kind: "spec", cross: false, label: "СПЕЦКАРТА МОЙР",  sub: "1 спецкарта на вибір — друга згорає" }
  };

  let _active = false;
  let _online = false;
  let _roomId = null;
  let _isHost = false;
  let _myIdx = 0;
  let _myUid = "local_0";
  let _n = 2;
  let _step = 1;
  let _stepEndsAt = 0;
  let _locked = false;
  let _resolvingStep = 0;
  let _draftId = "";
  let _arenaId = "classic";

  let _players = [];
  let _decks = [];
  // Типізовані слоти 6+3+1 (10 карт) для поточного гравця:
  // dmgOwn (0..2 зліва направо), dmgFoe (5..3 справа наліво)
  // healOwn (0..1 зліва направо), healFoe (2 справа наліво)
  // specOwn (0)
  let _slotState = { dmgOwn: [], dmgFoe: [], healOwn: [], healFoe: [], specOwn: [] };
  let _pairs = [];

  let _rafId = null;
  let _autoTimer = null;
  let _hostPollTimer = null;
  let _lastTimerTxt = "";
  let _draftRef = null;
  let _draftCb = null;
  let _sessionGen = 0;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function cardKey(c) {
    return c ? (c.t + ":" + c.r) : "";
  }

  function cloneCard(c) {
    return { t: c.t, r: c.r };
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function emptySlotState() {
    return { dmgOwn: [], dmgFoe: [], healOwn: [], healFoe: [], specOwn: [] };
  }

  function isCrossStep(step) {
    return !!(STEP_META[step] && STEP_META[step].cross);
  }

  // Напрямок передачі необраної карти для 2..6 гравців:
  // Кроки 5–6 -> -1 (друга карта згорає)
  // N = 2 -> (i + 1) % 2
  // N >= 3 -> Кроки 1–2: вліво (i + 1) % N; Кроки 3–4: вправо (i - 1 + N) % N
  function getPassTarget(playerIdx, step, nPlayers) {
    if (!isCrossStep(step)) return -1;
    if (nPlayers === 2) return (playerIdx + 1) % 2;
    return step <= 2 ? (playerIdx + 1) % nPlayers : (playerIdx - 1 + nPlayers) % nPlayers;
  }

  function getPassSource(playerIdx, step, nPlayers) {
    if (!isCrossStep(step)) return -1;
    if (nPlayers === 2) return (playerIdx + 1) % 2;
    return step <= 2 ? (playerIdx - 1 + nPlayers) % nPlayers : (playerIdx + 1) % nPlayers;
  }

  // Короткий тактичний опис під картою на екрані драфту (1–2 рядки)
  function getDraftHint(c) {
    const meta = typeof cardEffectMeta === "function" ? cardEffectMeta(c, false) : null;
    const t = c.t;
    const customHints = {
      Ф: "11 шкоди (18 при <40 HP)",
      Й: "20 шкоди + детонація ×2 отрути й кровотечі",
      И: "15 шкоди + відплата до +12 за минулий раунд",
      Ч: "10–28 шкоди · Дубль: макс. 28 та +6 HP",
      Щ: "25 шкоди (35 якщо у ворога більше хілів)",
      Я: "20 шкоди + 5 за зіграну карту ворога (до +15)",
      Ї: "21 шкоди + відкриває 2 карти в руці ворога",
      Л: "19 шкоди + ворог грає наступну карту наосліп",
      Є: "25–45 шкоди + 3 випадкові ефекти хаосу",
      Ґ: "25 шкоди · +4 щораунду в руці (до 45)",
      Ж: "10 шкоди (+3 по активному щиту / Егіді)",
      Ш: "9 шкоди · знімає 1 позитивний баф ворога",
      Ю: "10 шкоди · −30% лікування ворога в раунді",
      Ц: "8 шкоди + кровотеча −4×2 раунди",
      П: "9 шкоди (12 якщо атакуєш першим)",
      S: "10 шкоди · 1 раз повертається в руку (13)",
      P: "7 шкоди + отрута −4×2 кола",
      Z: "23 шкоди · пробиває блок Егіди",
      Y: "Подвійний удар: 2 × 12 шкоди",
      j: "18 шкоди в атаці / 25 із засідки в захисті",
      l: "22 шкоди · блокує наступний хіл ворога",
      A: "10 шкоди · забирає пріоритет наступного ходу",
      C: "Випадково 5–35 шкоди (30–35 — крит)",
      W: "21 шкоди (28 якщо отримував удар минулої дуелі)",
      E: "14 шкоди · обертає наступний хіл ворога в урон",
      q: "22 шкоди · скам'янює 1 карту ворога на 2 кола",
      a: "30 шкоди + горіння −15 наступного кола",
      G: "26 шкоди + горіння −15 наступного кола",
      L: "34 шкоди (42 якщо у тебе <50 HP)",
      0: "−30 HP ворогу та +15 HP собі",
      v: "−25 HP ворогу та +25 HP собі (вампіризм)",
      o: "40 шкоди · знищує щити та всі бафи ворога",
      ξ: "45 шкоди (60 при ≥2 статусах) · знімає бафи",
      ω: "40 шкоди · страта ≤35 HP або крадіжка карти",
      T: "+10 HP + панцир −25% від наступної атаки",
      t: "+30 HP + шипи 35% на 2 удари",
      n: "+40 HP + знімає всі негативні ефекти",
      r: "+30 HP + вічні +10 HP щокола",
      Ω: "+35 HP + реген 12×3 + порятунок від смерті",
      s: "Блок атаки/отрути + контрудар 50%",
      m: "Відбиває 100% шкоди або отрути назад",
      z: "Шок 75% · оглушує ворога при першому ході",
      i: "Заморозка: атака ворога −50%, спецкарти заблоковані",
      f: "Посилений вогняний удар 145%",
      x: "Страта: ×2 шкоди по ворогу з ≤50 HP",
      u: "Лють: шкода = 100 − твоє поточне HP",
      w: "Обмін руками з суперником",
      e: "Рулетка 4 мастей (Піка/Чирва/Бубна/Трефа)",
      c: "Копіює карту суперника з силою ×1.25",
      N: "Вирівнює HP між тобою та опонентом",
      Σ: "Краде 50% хілу ворога + 16 шкоди (або +12 HP)",
      Θ: "15 шкоди + Окови часу (−20% сили, стоп таймерів)",
      Λ: "−60% вхідної шкоди + перенос дебафа ворогу",
      Ψ: "Жертва −15 HP → удар −38 HP (+15 при ≤35 HP)",
      Π: "Нова рука + 15 до сили першої дії"
    };
    if (customHints[t]) return customHints[t];
    if (meta && meta.tip) {
      const v = typeof val === "function" ? val(c, 100) : 0;
      if (t === "p") return `Отрута −15×${DUR[c.r]} кола`;
      if (t === "g") return `Регенерація +20×${DUR[c.r]} кола`;
      if (HEAL_CARDS.includes(t)) return `+${v} HP · ${meta.tip}`;
      return `${v ? "−" + v + " HP · " : ""}${meta.tip}`;
    }
    return cardName(c);
  }

  // ===== СУВОРА ТИПІЗОВАНА ГЕНЕРАЦІЯ ПАР (6 ШКОДИ + 3 ЛІКУВАННЯ/СПЕЦ) =====
  function getEntries(cat, r) {
    return CODEX_ENTRIES.filter(e => e.cat === cat && e.r === r);
  }

  function pickTwoFromSamePool(pool, usedSet) {
    const clean = pool.filter(e => !usedSet.has(cardKey(e)));
    const src = clean.length >= 2 ? clean : pool;
    if (src.length < 2) return null;
    const sh = shuffleArr(src);
    const c1 = sh[0];
    const v1 = typeof val0 === "function" ? val0(c1, 100) : 15;
    const rest = sh.slice(1).filter(e => cardKey(e) !== cardKey(c1));
    rest.sort((a, b) => {
      const da = Math.abs((typeof val0 === "function" ? val0(a, 100) : 15) - v1);
      const db = Math.abs((typeof val0 === "function" ? val0(b, 100) : 15) - v1);
      return da - db;
    });
    const top = rest.slice(0, Math.min(6, rest.length));
    const c2 = top[Math.floor(Math.random() * top.length)] || rest[0];
    return c2 ? [cloneCard(c1), cloneCard(c2)] : null;
  }

  function generatePairForPlayer(step, currentDeck) {
    const used = new Set((currentDeck || []).map(cardKey));

    // Крок 1: 2 карти ШКОДИ (Зелена r=0 або Синя r=1, однакова рідкість)
    if (step === 1) {
      const r = Math.random() < 0.55 ? 0 : 1;
      return pickTwoFromSamePool(getEntries("dmg", r), used) || [{ t: "d", r }, { t: "p", r }];
    }

    // Крок 2: 2 карти ЛІКУВАННЯ (Зелена r=0, Синя r=1 або Фіолетова r=2, однакова рідкість)
    if (step === 2) {
      const roll = Math.random();
      const r = roll < 0.35 ? 0 : roll < 0.78 ? 1 : 2;
      return pickTwoFromSamePool(getEntries("heal", r), used) || [{ t: "h", r }, { t: "g", r }];
    }

    // Крок 3: 2 карти ШКОДИ (Синя r=1 або Фіолетова r=2, однакова рідкість)
    if (step === 3) {
      const r = Math.random() < 0.48 ? 1 : 2;
      return pickTwoFromSamePool(getEntries("dmg", r), used) || [{ t: "d", r }, { t: "p", r }];
    }

    // Крок 4: 2 карти ШКОДИ (Фіолетова r=2, Червона r=3 або Легендарна r=4, однакова рідкість)
    if (step === 4) {
      const roll = Math.random();
      const r = roll < 0.28 ? 4 : roll < 0.75 ? 3 : 2;
      return pickTwoFromSamePool(getEntries("dmg", r), used) || [{ t: "d", r }, { t: "p", r }];
    }

    // Крок 5 («Козир Лікування»): 2 сильні карти ЛІКУВАННЯ (r = 2, 3 або 4) — друга згорає
    if (step === 5) {
      const roll = Math.random();
      const r = roll < 0.26 ? 4 : roll < 0.68 ? 3 : 2;
      return pickTwoFromSamePool(getEntries("heal", r), used) || [{ t: "h", r }, { t: "g", r }];
    }

    // Крок 6 («Спецкарта Мойр»): 2 СПЕЦКАРТИ однакової рідкості (r = 2, 3 або 4) — друга згорає
    const roll = Math.random();
    const r = roll < 0.32 ? 4 : roll < 0.74 ? 3 : 2;
    return pickTwoFromSamePool(getEntries("spec", r), used) || [{ t: "s", r: 2 }, { t: "m", r: 2 }];
  }

  function generateAllStepPairs(step, nPlayers, decks) {
    const out = [];
    for (let i = 0; i < nPlayers; i++) {
      out.push(generatePairForPlayer(step, decks[i] || []));
    }
    return out;
  }

  // ===== РОЗУМНИЙ ШІ БОТІВ ДЛЯ ДРАФТУ =====
  function evaluateDraftCard(card, currentDeck) {
    const deck = currentDeck || [];
    const t = card.t;
    const baseVal = typeof val0 === "function" ? val0(card, 100) : 15;
    let score = baseVal + (card.r + 1) * 4.5;

    const healCount = deck.filter(c => HEAL_CARDS.includes(c.t)).length;
    const hasPoisonOrBleed = deck.some(c => POISON_BLEED_KEYS.includes(c.t));
    const hasGorgonDet = deck.some(c => c.t === "Й");
    const isHeal = HEAL_CARDS.includes(t);

    if (isHeal) {
      if (healCount === 0) score += 16;
      else if (healCount === 1) score += 8;
      else if (healCount >= 2) score += 3;
      if ("nΩrBT".includes(t)) score += 7;
    }

    if (t === "Й") score += hasPoisonOrBleed ? 18 : 2;
    if (POISON_BLEED_KEYS.includes(t) && hasGorgonDet) score += 13;
    if ((t === "Q" || t === "λ") && hasPoisonOrBleed) score += 9;

    if (t === "И") score += 9;
    if (t === "W") score += 6;
    if (t === "Ґ") score += 12;
    if (t === "Є") score += 11;
    if (t === "Ї") score += 8;
    if (t === "Л") score += 9;
    if (t === "o" || t === "ξ" || t === "ω") score += 10;
    if (t === "s" || t === "m") score += 16;
    if (t === "z" || t === "i" || t === "Λ" || t === "e" || t === "c") score += 13;

    if (t === "Ψ" && healCount <= 1) score -= 12;
    if (t === "μ" && healCount <= 1) score -= 9;

    score += (Math.random() - 0.5) * 3;
    return score;
  }

  function pickBotChoiceIndex(pair, currentDeck) {
    if (!pair || pair.length < 2) return 0;
    const s0 = evaluateDraftCard(pair[0], currentDeck);
    const s1 = evaluateDraftCard(pair[1], currentDeck);
    return s0 >= s1 ? 0 : 1;
  }

  // ===== ОЧИЩЕННЯ РЕСУРСІВ =====
  let _timerLoop = null;
  function stopTimerLoop() {
    if (_timerLoop) { _timerLoop.stop(); _timerLoop = null; }
    if (_rafId) {
      if (window.MatchCleanup) MatchCleanup.cancelAnimationFrame(_rafId);
      else cancelAnimationFrame(_rafId);
      _rafId = null;
    }
    if (_autoTimer) {
      if (window.MatchCleanup) MatchCleanup.clearTimeout(_autoTimer);
      else clearTimeout(_autoTimer);
      _autoTimer = null;
    }
    if (_hostPollTimer) {
      if (window.MatchCleanup) MatchCleanup.clearInterval(_hostPollTimer);
      else clearInterval(_hostPollTimer);
      _hostPollTimer = null;
    }
  }

  function detachFirebase() {
    if (_draftRef && _draftCb) {
      if (window.MatchCleanup) MatchCleanup.untrackFirebase(_draftRef, "value", _draftCb);
      else try { _draftRef.off("value", _draftCb); } catch (_) {}
    }
    _draftRef = null;
    _draftCb = null;
  }

  function cleanup(hideUi = true) {
    _sessionGen++;
    _active = false;
    _locked = false;
    _resolvingStep = 0;
    stopTimerLoop();
    detachFirebase();
    document.querySelectorAll(".dr-fly-clone").forEach(el => el.remove());
    if (hideUi) {
      const ov = $("draft-ov");
      if (ov) {
        ov.classList.remove("open");
        ov.setAttribute("aria-hidden", "true");
        ov.innerHTML = "";
      }
      if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
    }
  }

  // ===== РЕНДЕР ЕКРАНА ДРАФТУ (100dvh, ZERO SCROLL, 6 ШКОДИ + 3 ЛІКУВАННЯ + 1 СПЕЦ) =====
  function getDirectionInfo() {
    if (!isCrossStep(_step)) {
      const label = _step === 5 ? "КОЗИР ЛІКУВАННЯ · Друга карта згорає" : "СПЕЦКАРТА МОЙР · Друга карта згорає";
      return {
        cls: "dir-burn",
        html: `${UI_IC.fire}<span>${label}</span>`
      };
    }
    const targetIdx = getPassTarget(_myIdx, _step, _n);
    const targetName = (_players[targetIdx] && _players[targetIdx].name) || "Суперник";
    if (_n === 2) {
      return {
        cls: "dir-duel",
        html: `<span>Друга карта летить</span>${UI_IC.arrowRight}<b>${esc(targetName)}</b>`
      };
    }
    if (_step <= 2) {
      return {
        cls: "dir-left",
        html: `<span>Друга карта летить вліво</span>${UI_IC.arrowRight}<b>${esc(targetName)}</b>`
      };
    }
    return {
      cls: "dir-right",
      html: `<span>Друга карта летить вправо</span>${UI_IC.arrowLeft}<b>${esc(targetName)}</b>`
    };
  }

  function renderSlots63Html() {
    const st = _slotState || emptySlotState();
    const dmgArr = [];
    for (let i = 0; i < 6; i++) {
      const own = st.dmgOwn[i];
      const foe = st.dmgFoe[5 - i];
      if (own) {
        const col = (R[own.r] && R[own.r].c) || "#ff4769";
        dmgArr.push(`<div class="dr-slot filled-own slot-dmg" data-dmg-slot="${i}" style="--rc:${col}" title="Твоя карта шкоди"></div>`);
      } else if (foe) {
        const col = (R[foe.r] && R[foe.r].c) || "#a855f7";
        dmgArr.push(`<div class="dr-slot filled-foe slot-dmg" data-dmg-slot="${i}" style="--rc:${col}" title="Шкода від суперника">${UI_IC.thread}</div>`);
      } else {
        dmgArr.push(`<div class="dr-slot slot-dmg" data-dmg-slot="${i}"></div>`);
      }
    }

    const healArr = [];
    for (let i = 0; i < 3; i++) {
      const own = st.healOwn[i];
      const foe = st.healFoe[2 - i];
      if (own) {
        const col = (R[own.r] && R[own.r].c) || "#34d399";
        healArr.push(`<div class="dr-slot filled-own slot-sup" data-heal-slot="${i}" style="--rc:${col}" title="Твоя карта лікування"></div>`);
      } else if (foe) {
        const col = (R[foe.r] && R[foe.r].c) || "#2dd4bf";
        healArr.push(`<div class="dr-slot filled-foe slot-sup" data-heal-slot="${i}" style="--rc:${col}" title="Лікування від суперника">${UI_IC.thread}</div>`);
      } else {
        healArr.push(`<div class="dr-slot slot-sup" data-heal-slot="${i}"></div>`);
      }
    }

    const specOwn = st.specOwn[0];
    const specSlot = specOwn
      ? `<div class="dr-slot filled-own slot-spec" data-spec-slot="0" style="--rc:${(R[specOwn.r] && R[specOwn.r].c) || "#f59e0b"}" title="Твоя спецкарта"></div>`
      : `<div class="dr-slot slot-spec" data-spec-slot="0"></div>`;

    const dmgCnt = st.dmgOwn.length + st.dmgFoe.length;
    const healCnt = st.healOwn.length + st.healFoe.length;
    const specCnt = st.specOwn.length;

    return `
      <div class="dr-slots-63">
        <div class="dr-slot-group grp-dmg">
          <div class="dr-grp-lbl">${UI_IC.swords}<span>ШКОДА <b>${dmgCnt}/6</b></span></div>
          <div class="dr-grp-row g-6">${dmgArr.join("")}</div>
        </div>
        <div class="dr-slot-sep" aria-hidden="true">+</div>
        <div class="dr-slot-group grp-sup">
          <div class="dr-grp-lbl">${UI_IC.heartGreen}<span>ЛІКУВАННЯ <b>${healCnt}/3</b></span></div>
          <div class="dr-grp-row g-3">${healArr.join("")}</div>
        </div>
        <div class="dr-slot-sep" aria-hidden="true">+</div>
        <div class="dr-slot-group grp-spec">
          <div class="dr-grp-lbl">${UI_IC.sparkle}<span>СПЕЦ <b>${specCnt}/1</b></span></div>
          <div class="dr-grp-row g-1">${specSlot}</div>
        </div>
      </div>
    `;
  }

  function renderFoesHtml(readyMap = {}) {
    const passTgt = getPassTarget(_myIdx, _step, _n);
    const order = [];
    for (let k = 1; k < _n; k++) {
      order.push((_myIdx + k) % _n);
    }

    return order.map(idx => {
      const pl = _players[idx];
      if (!pl) return "";
      const av = (typeof AV_SVG !== "undefined" && AV_SVG[pl.crestIdx || 0]) ? AV_SVG[pl.crestIdx || 0] : "";
      const isTgt = idx === passTgt;
      const isReady = !!readyMap[pl.uid];
      let sideLabel = "Суперник";
      if (_n >= 3) {
        if (idx === (_myIdx + 1) % _n) sideLabel = "Зліва";
        else if (idx === (_myIdx - 1 + _n) % _n) sideLabel = "Справа";
        else sideLabel = `#${idx + 1}`;
      }
      return `
        <div class="dr-foe-chip ${_n >= 5 ? "compact" : ""} ${isTgt ? "is-target" : ""} ${isReady ? "is-ready" : ""}" data-foe-idx="${idx}">
          <span class="dr-foe-av">${av}</span>
          <span>${esc(pl.name)}</span>
          <span class="dr-foe-tag">${isReady ? "Готово" : (isTgt ? "Отримає" : sideLabel)}</span>
        </div>
      `;
    }).join("");
  }

  function renderDraftScreen(readyMap = {}) {
    const ov = $("draft-ov");
    if (!ov || !_active) return;
    const dir = getDirectionInfo();
    const sMeta = STEP_META[_step] || STEP_META[1];
    const myPair = _pairs[_myIdx] || [];

    const stepBadgeCls = sMeta.kind === "spec" ? "is-spec" : sMeta.kind === "heal" ? "is-sup" : "is-dmg";
    const stepBadgeIco = sMeta.kind === "spec" ? UI_IC.sparkle : sMeta.kind === "heal" ? UI_IC.heartGreen : UI_IC.swords;
    const footerHint = _locked
      ? `Очікуємо вибір інших гравців...`
      : (_step === 5
        ? `Обери <b>3-тю карту лікування</b> — інша карта згорить`
        : (_step === 6
          ? `Обери свою <b>Спецкарту</b> — інша карта згорить`
          : `Натисни на карту, яку <b>забереш собі</b> — інша дістанеться супернику`));

    ov.innerHTML = `
      <div class="dr-header">
        <div class="dr-top-row">
          <button type="button" class="dr-exit-btn" id="dr-exit-btn">${UI_IC.exit}<span>Вийти</span></button>
          <div class="dr-step-badge ${stepBadgeCls}">
            ${stepBadgeIco}
            <span>КРОК ${_step} / ${TOTAL_STEPS} · ${sMeta.label}</span>
          </div>
          <div class="dr-timer-num" id="dr-timer-num">10.0с</div>
        </div>

        <div class="dr-dir-pill ${dir.cls}">${dir.html}</div>

        <div class="dr-foes-row ${_n >= 4 ? "many-foes" : ""}" id="dr-foes-row">${renderFoesHtml(readyMap)}</div>

        <div class="dr-slots-wrap" id="dr-slots-wrap">${renderSlots63Html()}</div>

        <div class="dr-timer-track"><div class="dr-timer-fill" id="dr-timer-fill"></div></div>
      </div>

      <div class="dr-stage">
        <div class="dr-pair-row" id="dr-pair-row"></div>
      </div>

      <div class="dr-footer" id="dr-footer">${footerHint}</div>
    `;

    const pairRow = $("dr-pair-row");
    if (pairRow && myPair.length === 2) {
      myPair.forEach((card, idx) => {
        if (idx === 1) {
          pairRow.insertAdjacentHTML("beforeend", `<div class="dr-or-badge">АБО</div>`);
        }
        const col = document.createElement("div");
        col.className = "dr-choice-col";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dr-card-btn";
        btn.dataset.choice = String(idx);
        btn.disabled = _locked;
        btn.appendChild(cardEl(card, 0));
        btn.onclick = () => onPlayerPick(idx);

        const hint = document.createElement("div");
        hint.className = "dr-hint";
        hint.textContent = getDraftHint(card);

        col.append(btn, hint);
        pairRow.appendChild(col);
      });
    }

    if ($("dr-exit-btn")) {
      $("dr-exit-btn").onclick = () => {
        if (window.ExitGuard && typeof ExitGuard.openConfirm === "function") {
          ExitGuard.openConfirm();
        } else {
          exitDraftToMenu();
        }
      };
    }
  }

  function exitDraftToMenu() {
    const wasOnline = _online;
    if (window.MatchCleanup) MatchCleanup.destroyAll({ keepOnlineRoom: false });
    else cleanup(true);
    if (wasOnline && window.DCARD_NET) {
      DCARD_NET.leaveRoom(true);
    }
    if ($("ov")) {
      $("ov").style.display = "flex";
      if (typeof renderBentoHub === "function") renderBentoHub();
    }
    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
  }

  // ===== GPU-ТАЙМЕР (з обмеженням FPS 30/45/60 та автопаузою вкладки) =====
  function startStepTimer(onTimeout) {
    stopTimerLoop();
    _lastTimerTxt = "";
    const gen = _sessionGen;

    const tick = () => {
      if (!_active || gen !== _sessionGen) return false;
      const now = Date.now();
      const leftMs = Math.max(0, _stepEndsAt - now);
      const frac = Math.max(0, Math.min(1, leftMs / STEP_MS));
      const fill = $("dr-timer-fill");
      const num = $("dr-timer-num");
      const urgent = leftMs <= 3000;

      if (fill) {
        fill.style.transform = `scaleX(${frac.toFixed(4)})`;
        fill.classList.toggle("urgent", urgent);
      }
      const txt = (leftMs / 1000).toFixed(1) + "с";
      if (num && txt !== _lastTimerTxt) {
        _lastTimerTxt = txt;
        num.textContent = txt;
        num.classList.toggle("urgent", urgent);
      }

      if (leftMs <= 0) {
        stopTimerLoop();
        if (typeof onTimeout === "function") onTimeout();
        return false;
      }
      return true;
    };

    if (window.FrameLimiter) {
      _timerLoop = FrameLimiter.loop(tick, { matchScoped: true, pauseWhenHidden: false });
    } else {
      const legacyTick = () => {
        if (tick() !== false) _rafId = requestAnimationFrame(legacyTick);
      };
      _rafId = requestAnimationFrame(legacyTick);
    }
  }

  // ===== GPU-АНІМАЦІЇ ВИБОРУ, ПЕРЕДАЧІ ТА ЗГОРАННЯ =====
  async function animatePickVisual(keptIdx) {
    const pairRow = $("dr-pair-row");
    if (!pairRow) return;
    const btns = pairRow.querySelectorAll(".dr-card-btn");
    const keptBtn = btns[keptIdx];
    const otherBtn = btns[1 - keptIdx];
    const myPair = _pairs[_myIdx] || [];
    const keptCard = myPair[keptIdx];
    const otherCard = myPair[1 - keptIdx];
    const stepKind = (STEP_META[_step] && STEP_META[_step].kind) || "dmg";
    const burnOther = !isCrossStep(_step);

    btns.forEach(b => { b.disabled = true; });
    if (keptBtn) keptBtn.classList.add("is-picked");
    if (typeof snd === "function") snd("draftPick");

    const tasks = [];

    if (keptBtn && keptCard) {
      const srcR = keptBtn.getBoundingClientRect();
      let sel;
      if (stepKind === "spec") {
        sel = `.dr-slot[data-spec-slot="0"]`;
      } else if (stepKind === "heal") {
        const targetSlotIdx = Math.min(2, _slotState.healOwn.length);
        sel = `.dr-slot[data-heal-slot="${targetSlotIdx}"]`;
      } else {
        const targetSlotIdx = Math.min(5, _slotState.dmgOwn.length);
        sel = `.dr-slot[data-dmg-slot="${targetSlotIdx}"]`;
      }
      const slotEl = document.querySelector(sel);
      const dstR = slotEl ? slotEl.getBoundingClientRect() : { left: srcR.left, top: 60, width: 36, height: 28 };

      const clone = document.createElement("div");
      clone.className = "dr-fly-clone";
      clone.style.cssText = `position:fixed;left:${srcR.left}px;top:${srcR.top}px;width:${srcR.width}px;height:${srcR.height}px;z-index:99;pointer-events:none;will-change:transform,opacity;`;
      clone.appendChild(cardEl(keptCard, 0));
      clone.firstChild.style.width = "100%";
      clone.firstChild.style.height = "100%";
      document.body.appendChild(clone);
      keptBtn.style.opacity = "0";

      const dx = (dstR.left + dstR.width / 2) - (srcR.left + srcR.width / 2);
      const dy = (dstR.top + dstR.height / 2) - (srcR.top + srcR.height / 2);
      if (clone.animate) {
        tasks.push(clone.animate([
          { transform: "translate(0,0) scale(1.06)", opacity: 1 },
          { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(0.22)`, opacity: 0.2 }
        ], { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }).finished.then(() => clone.remove()).catch(() => clone.remove()));
      } else {
        clone.remove();
      }
    }

    if (otherBtn && otherCard) {
      const srcR = otherBtn.getBoundingClientRect();
      const clone = document.createElement("div");
      clone.className = "dr-fly-clone";
      clone.style.cssText = `position:fixed;left:${srcR.left}px;top:${srcR.top}px;width:${srcR.width}px;height:${srcR.height}px;z-index:98;pointer-events:none;will-change:transform,opacity;`;
      clone.appendChild(cardEl(otherCard, 0));
      clone.firstChild.style.width = "100%";
      clone.firstChild.style.height = "100%";
      document.body.appendChild(clone);
      otherBtn.style.opacity = "0";

      if (burnOther) {
        if (typeof snd === "function") setTimeout(() => snd("draftBurn"), 90);
        if (typeof sparkBurst === "function") {
          setTimeout(() => sparkBurst(srcR.left + srcR.width / 2, srcR.top + srcR.height / 2, ["#fde047", "#f97316", "#e11d48"], 24, 100), 120);
        }
        if (clone.animate) {
          tasks.push(clone.animate([
            { transform: "scale(1)", opacity: 1, filter: "brightness(1)" },
            { transform: "scale(1.12) rotate(4deg)", opacity: 1, filter: "brightness(2.2) saturate(1.8)", offset: 0.35 },
            { transform: "scale(0.35) translateY(-28px) rotate(-10deg)", opacity: 0, filter: "brightness(2.8)" }
          ], { duration: 420, easing: "ease-in", fill: "forwards" }).finished.then(() => clone.remove()).catch(() => clone.remove()));
        } else {
          clone.remove();
        }
      } else {
        const passTgt = getPassTarget(_myIdx, _step, _n);
        const foeEl = document.querySelector(`.dr-foe-chip[data-foe-idx="${passTgt}"]`);
        const dstR = foeEl ? foeEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 80, width: 40, height: 28 };
        const dx = (dstR.left + dstR.width / 2) - (srcR.left + srcR.width / 2);
        const dy = (dstR.top + dstR.height / 2) - (srcR.top + srcR.height / 2);

        if (typeof snd === "function") setTimeout(() => snd("draftPass"), 120);
        tasks.push((async () => {
          if (clone.animate) {
            await clone.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 110, easing: "ease-in" }).finished.catch(() => {});
          }
          clone.innerHTML = "";
          const bk = hidEl(otherCard);
          bk.style.width = "100%";
          bk.style.height = "100%";
          clone.appendChild(bk);
          if (clone.animate) {
            await clone.animate([
              { transform: "translate(0,0) scaleX(0.2) scale(0.95)", opacity: 1 },
              { transform: "translate(0,-12px) scaleX(1) scale(0.88)", opacity: 1, offset: 0.25 },
              { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(0.22) rotate(${dx >= 0 ? 18 : -18}deg)`, opacity: 0.15 }
            ], { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }).finished.catch(() => {});
          }
          clone.remove();
        })());
      }
    }

    await Promise.all(tasks);
  }

  async function showFateWovenBanner(gen) {
    const ov = $("draft-ov");
    if (!ov || gen !== _sessionGen) return;
    if (typeof snd === "function") snd("draftDone");
    const banner = document.createElement("div");
    banner.className = "dr-woven-ov";
    banner.innerHTML = `
      <div class="dr-woven-ico">${UI_IC.moiraiDraft}</div>
      <div class="dr-woven-title">ДОЛЮ СПЛЕТЕНО</div>
      <div class="dr-woven-sub">Повна колода: 6 шкоди + 3 лікування + 1 спецкарта · Вихід на арену</div>
    `;
    ov.appendChild(banner);
    await new Promise(r => setTimeout(r, 820));
  }

  function sortDraftHandForBattle(cards) {
    const ord = t => isSp(t) ? 2 : HEAL_CARDS.includes(t) ? 1 : 0;
    return shuffleArr(cards).map(cloneCard).sort((a, b) => ord(a.t) - ord(b.t) || a.r - b.r);
  }

  // ===== ОФЛАЙН-РЕЖИМ (ПРОТИ БОТІВ: 1×1 АБО 3 ГРАВЦІ) =====
  function startOffline(playerCount = 2) {
    cleanup(false);
    _active = true;
    _online = false;
    _isHost = true;
    _n = Math.max(2, Math.min(6, Number(playerCount) || 2));
    _myIdx = 0;
    _myUid = "local_0";
    _step = 1;
    _locked = false;
    _arenaId = DRAFT_ARENAS[Math.floor(Math.random() * DRAFT_ARENAS.length)];

    const myNick = (typeof PROFILE !== "undefined" && PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim() : "ТИ";
    const botNames = ["Тінь", "Кібер", "Лорд", "Вартовий", "Фантом"];
    _players = [];
    for (let i = 0; i < _n; i++) {
      _players.push({
        idx: i,
        uid: i === 0 ? "local_0" : ("bot_" + i),
        name: i === 0 ? myNick : (botNames[i - 1] || `Бот ${i}`),
        crestIdx: i === 0 ? (Number(PROFILE.crest) || 0) : ((i + 2) % AV_SVG.length),
        bannerIdx: i === 0 ? (Number(PROFILE.banner) || 0) : (i % PL_BANNERS.length),
        isBot: i !== 0
      });
    }

    _decks = Array.from({ length: _n }, () => []);
    _slotState = emptySlotState();

    if ($("ov")) $("ov").style.display = "none";
    const ov = $("draft-ov");
    if (ov) {
      ov.classList.add("open");
      ov.setAttribute("aria-hidden", "false");
    }
    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();

    beginOfflineStep();
  }

  function beginOfflineStep() {
    if (!_active || _online) return;
    _locked = false;
    _pairs = generateAllStepPairs(_step, _n, _decks);
    _stepEndsAt = Date.now() + STEP_MS;
    renderDraftScreen({});

    const gen = _sessionGen;
    startStepTimer(() => {
      if (!_active || gen !== _sessionGen || _locked) return;
      const autoIdx = Math.floor(Math.random() * 2);
      onPlayerPick(autoIdx);
    });
  }

  async function onPlayerPick(choiceIdx) {
    if (!_active || _locked) return;
    _locked = true;
    const gen = _sessionGen;
    const safeIdx = choiceIdx === 1 ? 1 : 0;

    if (_online) {
      await submitOnlinePick(safeIdx, gen);
      return;
    }

    stopTimerLoop();
    await animatePickVisual(safeIdx);
    if (!_active || gen !== _sessionGen) return;

    const choices = Array(_n).fill(0);
    choices[_myIdx] = safeIdx;
    for (let i = 0; i < _n; i++) {
      if (i === _myIdx) continue;
      choices[i] = pickBotChoiceIndex(_pairs[i], _decks[i]);
    }

    for (let i = 0; i < _n; i++) {
      const pair = _pairs[i];
      const kept = cloneCard(pair[choices[i]]);
      const passed = cloneCard(pair[1 - choices[i]]);
      _decks[i].push(kept);

      const tgt = getPassTarget(i, _step, _n);
      if (tgt >= 0) {
        _decks[tgt].push(passed);
      }
    }

    const stepKind = (STEP_META[_step] && STEP_META[_step].kind) || "dmg";
    const myKept = _pairs[_myIdx][safeIdx];
    if (stepKind === "spec") {
      _slotState.specOwn.push({ r: myKept.r });
    } else if (stepKind === "heal") {
      _slotState.healOwn.push({ r: myKept.r });
    } else {
      _slotState.dmgOwn.push({ r: myKept.r });
    }
    if (isCrossStep(_step)) {
      const srcIdx = getPassSource(_myIdx, _step, _n);
      const passedToMe = _pairs[srcIdx][1 - choices[srcIdx]];
      if (stepKind === "heal") {
        _slotState.healFoe.push({ r: passedToMe.r });
      } else {
        _slotState.dmgFoe.push({ r: passedToMe.r });
      }
    }

    if (_step < TOTAL_STEPS) {
      _step++;
      beginOfflineStep();
    } else {
      renderDraftScreen({});
      await showFateWovenBanner(gen);
      if (!_active || gen !== _sessionGen) return;
      const finalDecks = _decks.map(d => sortDraftHandForBattle(d));
      const arenaId = _arenaId;
      const nPlayers = _n;
      cleanup(true);
      if (typeof start === "function") {
        start(nPlayers, null, { decks: finalDecks, arenaId, isDraft: true });
      }
    }
  }

  // ===== ОНЛАЙН-СИНХРОНІЗАЦІЯ FIREBASE (2..6 ГРАВЦІВ) =====
  function buildInitialOnlineDraftPayload(activeSeats, arenaId, ranked = false) {
    const nPlayers = activeSeats.length;
    const players = activeSeats.map((s, idx) => ({
      netSeat: idx,
      origSeat: s.seat,
      uid: s.uid,
      name: s.nick || `Гравець ${idx + 1}`,
      crestIdx: Number(s.crest) || 0,
      bannerIdx: Number(s.banner) || 0,
      cardBack: s.cardBack || "classic",
      isBot: !!s.isBot
    }));
    const decksMap = {};
    const slotMeta = {};
    const decksArr = [];
    players.forEach((p, idx) => {
      decksMap[p.uid] = [];
      slotMeta[p.uid] = emptySlotState();
      decksArr[idx] = [];
    });
    const step1PairsArr = generateAllStepPairs(1, nPlayers, decksArr);
    const pairsMap = {};
    players.forEach((p, idx) => {
      pairsMap[p.uid] = step1PairsArr[idx];
    });

    return {
      draftId: "d_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      phase: "draft",
      step: 1,
      stepEndsAt: Date.now() + STEP_MS + 600,
      arenaId: arenaId || DRAFT_ARENAS[0],
      ranked: !!ranked,
      players,
      pairs: pairsMap,
      picks: {},
      decks: decksMap,
      slotMeta
    };
  }

  function startOnline(roomId, roomData) {
    if (!roomData || !roomData.draft || !window.DCARD_FB || !DCARD_FB.db) return;
    cleanup(false);
    const d = roomData.draft;
    _active = true;
    _online = true;
    _roomId = roomId;
    _isHost = !!(window.NET && NET.isHost);
    _draftId = d.draftId || "";
    _arenaId = d.arenaId || "classic";
    _players = (d.players || []).map((p, idx) => Object.assign({ idx }, p));
    _n = _players.length;
    _myUid = DCARD_FB.uid;
    _myIdx = Math.max(0, _players.findIndex(p => p.uid === _myUid));
    _step = 0;

    if ($("ov")) $("ov").style.display = "none";
    const ov = $("draft-ov");
    if (ov) {
      ov.classList.add("open");
      ov.setAttribute("aria-hidden", "false");
    }
    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();

    const ref = DCARD_FB.db.ref(`rooms/${roomId}/draft`);
    const gen = _sessionGen;
    const cb = (snap) => {
      if (!_active || gen !== _sessionGen) return;
      const valData = snap.val();
      if (!valData) return;
      handleOnlineSnapshot(valData, gen);
    };
    _draftRef = ref;
    _draftCb = cb;
    if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "value", cb);
    else ref.on("value", cb);

    if (_isHost) {
      const pollFn = () => {
        if (!_active || gen !== _sessionGen) return;
        ref.once("value").then(s => {
          const cur = s.val();
          if (cur && cur.phase === "draft" && Date.now() >= (cur.stepEndsAt || 0) + 600) {
            hostTryAdvanceOnlineStep(cur, gen);
          }
        }).catch(() => {});
      };
      _hostPollTimer = window.MatchCleanup ? MatchCleanup.setInterval(pollFn, 600) : setInterval(pollFn, 600);
    }
  }

  function handleOnlineSnapshot(d, gen) {
    if (d.phase === "battle") {
      showFateWovenBanner(gen);
      return;
    }

    const stepNum = Number(d.step) || 1;
    const stepKey = "s" + stepNum;
    const picks = (d.picks && d.picks[stepKey]) || {};
    const readyMap = {};
    Object.keys(picks).forEach(uid => {
      if (picks[uid] && picks[uid].ready) readyMap[uid] = true;
    });

    const rawSt = (d.slotMeta && d.slotMeta[_myUid]) || {};
    _slotState = {
      dmgOwn: Array.isArray(rawSt.dmgOwn) ? rawSt.dmgOwn : [],
      dmgFoe: Array.isArray(rawSt.dmgFoe) ? rawSt.dmgFoe : [],
      healOwn: Array.isArray(rawSt.healOwn) ? rawSt.healOwn : [],
      healFoe: Array.isArray(rawSt.healFoe) ? rawSt.healFoe : [],
      specOwn: Array.isArray(rawSt.specOwn) ? rawSt.specOwn : []
    };
    _pairs = _players.map(p => (d.pairs && d.pairs[p.uid]) || []);

    const isNewStep = stepNum !== _step;
    if (isNewStep) {
      _step = stepNum;
      _stepEndsAt = Number(d.stepEndsAt) || (Date.now() + STEP_MS);
      _locked = !!readyMap[_myUid];
      renderDraftScreen(readyMap);

      startStepTimer(() => {
        if (!_active || gen !== _sessionGen) return;
        if (!_locked) {
          onPlayerPick(Math.floor(Math.random() * 2));
        }
        if (_isHost) {
          setTimeout(() => {
            if (_active && gen === _sessionGen && _step === stepNum) {
              hostTryAdvanceOnlineStep(d, gen);
            }
          }, 550);
        }
      });

      if (_isHost) {
        _players.forEach((p, idx) => {
          if (p.isBot && !readyMap[p.uid]) {
            const pair = _pairs[idx];
            const deck = (d.decks && d.decks[p.uid]) || [];
            const botPick = pickBotChoiceIndex(pair, deck);
            setTimeout(() => {
              if (!_active || gen !== _sessionGen || _step !== stepNum) return;
              DCARD_FB.db.ref(`rooms/${_roomId}/draft/picks/${stepKey}/${p.uid}`).set({
                keptCard: cloneCard(pair[botPick]),
                passedCard: cloneCard(pair[1 - botPick]),
                keptIdx: botPick,
                ready: true,
                ts: Date.now()
              }).catch(() => {});
            }, 350 + idx * 140);
          }
        });
      }
    } else {
      const foesRow = $("dr-foes-row");
      if (foesRow) foesRow.innerHTML = renderFoesHtml(readyMap);
    }

    if (_isHost) {
      const allReady = _players.every(p => readyMap[p.uid]);
      if (allReady || Date.now() >= (d.stepEndsAt || 0) + 600) {
        hostTryAdvanceOnlineStep(d, gen);
      }
    }
  }

  async function submitOnlinePick(keptIdx, gen) {
    const myPair = _pairs[_myIdx] || [];
    if (myPair.length < 2 || !_roomId) return;
    const stepKey = "s" + _step;
    const footer = $("dr-footer");
    if (footer) footer.textContent = "Вибір зафіксовано — очікуємо суперників...";

    // Записуємо вибір у Firebase МИТТЄВО до завершення анімації, щоб карта ніколи не губилась на межі таймера
    const writePromise = DCARD_FB.db.ref(`rooms/${_roomId}/draft/picks/${stepKey}/${_myUid}`).set({
      keptCard: cloneCard(myPair[keptIdx]),
      passedCard: cloneCard(myPair[1 - keptIdx]),
      keptIdx,
      ready: true,
      ts: Date.now()
    }).catch(err => {
      console.warn("[DraftEngine] submitOnlinePick error:", err);
    });

    await Promise.all([writePromise, animatePickVisual(keptIdx)]);
    if (!_active || gen !== _sessionGen) return;
  }

  async function hostTryAdvanceOnlineStep(d, gen) {
    const stepNum = Number(d.step) || 1;
    if (!_isHost || !_active || gen !== _sessionGen) return;
    if (_resolvingStep >= stepNum) return;
    _resolvingStep = stepNum;

    try {
      const roomRef = DCARD_FB.db.ref(`rooms/${_roomId}`);
      const snap = await roomRef.child("draft").once("value");
      const cur = snap.val();
      if (!cur || cur.phase !== "draft" || Number(cur.step) !== stepNum) return;

      const stepKey = "s" + stepNum;
      const picks = (cur.picks && cur.picks[stepKey]) || {};
      const decks = {};
      const slotMeta = {};
      const stepKind = (STEP_META[stepNum] && STEP_META[stepNum].kind) || "dmg";

      _players.forEach(p => {
        decks[p.uid] = Array.isArray(cur.decks && cur.decks[p.uid]) ? cur.decks[p.uid].slice() : [];
        const prev = (cur.slotMeta && cur.slotMeta[p.uid]) || {};
        slotMeta[p.uid] = {
          dmgOwn: Array.isArray(prev.dmgOwn) ? prev.dmgOwn.slice() : [],
          dmgFoe: Array.isArray(prev.dmgFoe) ? prev.dmgFoe.slice() : [],
          healOwn: Array.isArray(prev.healOwn) ? prev.healOwn.slice() : [],
          healFoe: Array.isArray(prev.healFoe) ? prev.healFoe.slice() : [],
          specOwn: Array.isArray(prev.specOwn) ? prev.specOwn.slice() : []
        };
      });

      _players.forEach((p, idx) => {
        const pair = (cur.pairs && cur.pairs[p.uid]) || [{ t: "d", r: 0 }, { t: "d", r: 0 }];
        const pk = picks[p.uid];
        const kIdx = (pk && typeof pk.keptIdx === "number") ? pk.keptIdx : (p.isBot ? pickBotChoiceIndex(pair, decks[p.uid]) : Math.floor(Math.random() * 2));
        const kept = cloneCard(pair[kIdx] || pair[0]);
        const passed = cloneCard(pair[1 - kIdx] || pair[1]);

        decks[p.uid].push(kept);
        if (stepKind === "spec") slotMeta[p.uid].specOwn.push({ r: kept.r });
        else if (stepKind === "heal") slotMeta[p.uid].healOwn.push({ r: kept.r });
        else slotMeta[p.uid].dmgOwn.push({ r: kept.r });

        const tgtIdx = getPassTarget(idx, stepNum, _n);
        if (tgtIdx >= 0 && _players[tgtIdx]) {
          const tgtUid = _players[tgtIdx].uid;
          decks[tgtUid].push(passed);
          if (stepKind === "heal") slotMeta[tgtUid].healFoe.push({ r: passed.r });
          else slotMeta[tgtUid].dmgFoe.push({ r: passed.r });
        }
      });

      if (stepNum < TOTAL_STEPS) {
        const nextStep = stepNum + 1;
        const decksArr = _players.map(p => decks[p.uid]);
        const nextPairsArr = generateAllStepPairs(nextStep, _n, decksArr);
        const nextPairsMap = {};
        _players.forEach((p, idx) => {
          nextPairsMap[p.uid] = nextPairsArr[idx];
        });

        await roomRef.child("draft").update({
          step: nextStep,
          stepEndsAt: Date.now() + STEP_MS + 400,
          pairs: nextPairsMap,
          decks,
          slotMeta
        });
      } else {
        await roomRef.child("draft").update({
          phase: "battle",
          decks,
          slotMeta
        });

        const playersPayload = _players.map((p, idx) => ({
          netSeat: idx,
          origSeat: p.origSeat ?? idx,
          uid: p.uid,
          name: p.name,
          crestIdx: Number(p.crestIdx) || 0,
          bannerIdx: Number(p.bannerIdx) || 0,
          cardBack: p.cardBack || "classic",
          isBot: !!p.isBot,
          hand: sortDraftHandForBattle(decks[p.uid] || [])
        }));

        const matchPayload = {
          matchId: "m_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
          arenaId: cur.arenaId || DRAFT_ARENAS[0],
          startPtr: Math.floor(Math.random() * playersPayload.length),
          isDraft: true,
          ranked: !!cur.ranked,
          gameMode: "draft",
          players: playersPayload,
          moves: {},
          rng: {},
          refills: {}
        };

        setTimeout(async () => {
          try {
            await roomRef.child("match").set(matchPayload);
            await roomRef.child("meta/status").set("playing");
          } catch (e) {
            console.warn("[DraftEngine] start online battle error:", e);
          }
        }, 850);
      }
    } catch (err) {
      console.warn("[DraftEngine] hostTryAdvanceOnlineStep error:", err);
      _resolvingStep = stepNum - 1;
    }
  }

  window.DraftEngine = {
    startOffline,
    startOnline,
    cleanup,
    isActive: () => !!_active,
    buildInitialOnlineDraftPayload,
    evaluateDraftCard,
    getPassTarget,
    DRAFT_ARENAS
  };
})();
