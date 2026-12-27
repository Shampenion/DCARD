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
  const POISON_BLEED_KEYS = "pPμЦЄΧ";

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
  let _needsIntro = false;
  let _introPlaying = false;
  let _introTimers = [];
  let _prevSlotCounts = { dmgOwn: 0, dmgFoe: 0, healOwn: 0, healFoe: 0, specOwn: 0 };

  function isReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function clearIntroTimers() {
    while (_introTimers.length) {
      const id = _introTimers.pop();
      if (window.MatchCleanup) MatchCleanup.clearTimeout(id);
      else clearTimeout(id);
    }
  }

  function scheduleDraft(fn, ms, gen) {
    const wrapped = () => {
      if (!_active || gen !== _sessionGen) return;
      fn();
    };
    const id = window.MatchCleanup ? MatchCleanup.setTimeout(wrapped, ms) : setTimeout(wrapped, ms);
    _introTimers.push(id);
    return id;
  }

  function getSlotCounts(st) {
    const s = st || emptySlotState();
    return {
      dmgOwn: s.dmgOwn.length,
      dmgFoe: s.dmgFoe.length,
      healOwn: s.healOwn.length,
      healFoe: s.healFoe.length,
      specOwn: s.specOwn.length
    };
  }

  function makeDraftBackEl(card, stepKind) {
    const backId = typeof getPlayerCardBackId === "function"
      ? getPlayerCardBackId()
      : ((typeof PROFILE !== "undefined" && PROFILE && PROFILE.cardBack) || "classic");
    if (typeof backSvg === "function") {
      const k = stepKind === "spec" ? "s" : stepKind === "heal" ? "h" : "d";
      const e = document.createElement("div");
      e.className = `card back cback-${backId}`;
      if (typeof applyCardBackStyle === "function") applyCardBackStyle(e, backId);
      e.innerHTML = backSvg(k, backId);
      return e;
    }
    return typeof hidEl === "function" ? hidEl(card, backId) : document.createElement("div");
  }

  function spawnDraftSparks(px, py, cols, n, spd) {
    const fxLayer = $("dr-fx-layer");
    if (!fxLayer || isReducedMotion()) return;
    const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
    if (pScale <= 0) return;
    const count = Math.max(4, Math.round(n * pScale));
    for (let k = 0; k < count; k++) {
      const sp = document.createElement("div");
      const col = cols[k % cols.length];
      const ang = (Math.PI * 2 * k) / count + (Math.random() - 0.5) * 0.45;
      const dist = (spd || 110) * (0.45 + Math.random() * 0.85);
      const len = 8 + Math.random() * 14;
      sp.className = "dr-fx-spark";
      sp.style.cssText = `left:${px}px;top:${py}px;width:${len.toFixed(1)}px;height:2.4px;margin:-1.2px 0 0 -${len.toFixed(1)}px;background:linear-gradient(90deg,transparent,${col});box-shadow:0 0 8px ${col};`;
      fxLayer.appendChild(sp);
      if (sp.animate) {
        sp.animate([
          { transform: `translate3d(0,0,0) rotate(${ang}rad) scaleX(0.6)`, opacity: 0 },
          { transform: `translate3d(${(Math.cos(ang) * dist * 0.45).toFixed(1)}px,${(Math.sin(ang) * dist * 0.45).toFixed(1)}px,0) rotate(${ang}rad) scaleX(1.1)`, opacity: 1, offset: 0.25 },
          { transform: `translate3d(${(Math.cos(ang) * dist).toFixed(1)}px,${(Math.sin(ang) * dist + 18).toFixed(1)}px,0) rotate(${ang}rad) scaleX(0.2)`, opacity: 0 }
        ], { duration: 480 + Math.random() * 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" })
          .finished.then(() => sp.remove()).catch(() => sp.remove());
      } else {
        sp.remove();
      }
    }
  }

  function spawnDraftRing(px, py, col, sz) {
    const fxLayer = $("dr-fx-layer");
    if (!fxLayer || isReducedMotion()) return;
    const el = document.createElement("div");
    el.className = "dr-fx-ring";
    el.style.cssText = `left:${(px - sz / 2).toFixed(1)}px;top:${(py - sz / 2).toFixed(1)}px;width:${sz}px;height:${sz}px;border:2px solid ${col};box-shadow:0 0 18px ${col}, inset 0 0 14px ${col}66;`;
    fxLayer.appendChild(el);
    if (el.animate) {
      el.animate([
        { transform: "scale(0.28)", opacity: 0.92 },
        { transform: "scale(1.85)", opacity: 0 }
      ], { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" })
        .finished.then(() => el.remove()).catch(() => el.remove());
    } else {
      el.remove();
    }
  }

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
      Ф: "16 шкоди (23 при <40 HP)",
      Й: "20 шкоди + детонація ×2 отрути й кровотечі",
      И: "15 шкоди + відплата до +12 за минулий раунд",
      Ч: "10–28 шкоди · Дубль: макс. 28 та +6 HP",
      Щ: "31 шкоди (41 якщо у ворога більше хілів)",
      Я: "26 шкоди + 5 за зіграну карту ворога (до +15)",
      Ї: "28 шкоди + відкриває 2 карти в руці ворога",
      Л: "26 шкоди + ворог грає наступну карту наосліп",
      Є: "25–45 шкоди + 3 випадкові ефекти хаосу",
      Н: "16 шкоди або 22, якщо у ворога більше HP",
      е: "Перелив · +18 HP, до 8 надлишку стають щитом на хід",
      А: "30 шкоди або 40 після лікування ворога в цій дуелі",
      Т: "Якщо у ворога більше HP, −30 та +14 HP тобі. Інакше −45",
      Ґ: "30 шкоди · +5 щораунду в руці (до 55)",
      Ж: "10 шкоди (+3 по активному щиту / Егіді)",
      Ш: "9 шкоди · знімає 1 позитивний баф ворога",
      Ю: "10 шкоди · −30% лікування ворога в раунді",
      Ц: "8 шкоди + кровотеча −4×2 раунди",
      П: "9 шкоди (12 якщо атакуєш першим)",
      S: "10 шкоди · 1 раз повертається в руку (13)",
      P: "7 шкоди + отрута −4×2 кола",
      Z: "23 шкоди · пробиває блок Егіди",
      Y: "Подвійний удар: 2 × 12 шкоди",
      j: "22 шкоди в атаці / 29 із засідки в захисті",
      l: "22 шкоди · блокує наступний хіл ворога",
      A: "10 шкоди · забирає пріоритет наступного ходу",
      C: "Випадково 5–35 шкоди (30–35 — крит)",
      W: "21 шкоди (28 якщо отримував удар минулої дуелі)",
      E: "14 шкоди · обертає наступний хіл ворога в урон",
      q: "22 шкоди · скам'янює 1 карту ворога на 2 кола",
      a: "30 шкоди + горіння −15 наступного кола",
      G: "26 шкоди + горіння по 9 за 2 кола",
      L: "34 шкоди (42 якщо у тебе <50 HP)",
      0: "−30 HP ворогу та +15 HP собі",
      v: "25 шкоди, лікує за фактично відібрані HP",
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
      i: "Панцир −60% (відбиває 60% кригою) + заморозка спецкарти",
      f: "−34 HP + Горіння −7×2 + баф +25% до наступної атаки",
      x: "−32 HP (страта −65 HP при ≤30 HP) + +15 HP за добивання",
      u: "Лють: шкода = максимальне HP мінус поточне",
      w: "Обмін руками з суперником",
      e: "Рулетка 4 мастей (Піка/Чирва/Бубна/Трефа)",
      c: "Копіює карту суперника з силою ×1.25",
      N: "Обидва отримуєте середнє HP. Вигідно, коли ти відстаєш",
      Σ: "Копіює 75% атаки або 100% хілу ворога (інакше +22 HP і +12 броні)",
      Θ: "−22 HP + блок найсильнішої атаки (−25% назавжди) + дебафи +1 раунд",
      Λ: "−65% шкоди + повне очищення (+18 HP) + заміна найслабшої карти",
      Ψ: "Жертва −15 HP → удар −38 HP (+15 при ≤35 HP)",
      Π: "12 щита, до 3 покращень та +15 до наступної атаки або лікування",
      Ξ: "65% ухилення + контратака −20 HP (при провалі +15 HP)",
      Υ: "Краде найсильніший хіл/захист ворога (або −30 прямої шкоди)",
      Χ: "3 укуси по −13 (39): знімає щити, кровотеча −6×2, чистий удар",
      б: "+10 HP (+14 HP після отриманої шкоди минулого кола)",
      г: "+9 HP + 4 тимчасового щита на 1 хід",
      д: "+8 HP (+5 HP наступного кола, якщо немає регенерації)",
      ж: "+10 HP + 2 за кожен зіграний раніше хіл у матчі",
      з: "+11 HP · скорочує всі дебафи на −1 коло",
      и: "+14 HP + 7 щита (14 щита, якщо вже є щит)",
      й: "+12 HP (+11 HP наприкінці кола без шкоди по HP)",
      л: "+19 HP (+29 HP та +5 до наступної атаки при <35 HP)",
      м: "+18 HP · покращує 1 зелену/синю карту на +1 рідкість",
      п: "+26 HP · Кам'яна шкіра (−5 шкоди від атак на 2 кола)",
      ф: "+25 HP · наступний хіл спрацює двічі (100% + 50%)",
      ц: "+27 HP · +10 назавжди найслабшій карті атаки в руці",
      ч: "+42 HP · +15 до максимуму здоров'я назавжди в бою",
      ш: "+35 HP + 15 щита · дебафи → реген +9×2 кола за кожен",
      щ: "+38 HP · постійна аура +25% до всіх майбутніх хілів"
    };
    if (customHints[t]) return customHints[t];
    if (meta && meta.tip) {
      const v = typeof val === "function" ? val(c, 100) : 0;
      if (t === "p") return `Отрута −${val0(c)}×${DUR[c.r]} кола`;
      if (t === "g") return `Регенерація +${val0(c)}×${DUR[c.r]} кола`;
      if (HEAL_CARDS.includes(t)) return `+${v} HP · ${meta.tip}`;
      return `${v ? "−" + v + " HP · " : ""}${meta.tip}`;
    }
    return cardName(c);
  }

  // ===== СУВОРА ТИПІЗОВАНА ГЕНЕРАЦІЯ ПАР (6 ШКОДИ + 3 ЛІКУВАННЯ/СПЕЦ) =====
  function getEntries(cat, r) {
    return CODEX_ENTRIES.filter(e => e.cat === cat && e.r === r);
  }

  function draftBaseValue(card) {
    const base = val0(card, card.t === "u" ? 55 : 100);
    if (card.t === "p" || card.t === "g") return base * DUR[card.r] * 0.8;
    if (isSp(card.t)) return Math.max(base, R[card.r].d);
    return base;
  }

  function pickTwoFromSamePool(pool, usedSet) {
    const clean = pool.filter(e => !usedSet.has(cardKey(e)));
    const src = clean.length >= 2 ? clean : pool;
    if (src.length < 2) return null;
    const sh = shuffleArr(src);
    const c1 = sh[0];
    const v1 = draftBaseValue(c1);
    const rest = sh.slice(1).filter(e => cardKey(e) !== cardKey(c1));
    rest.sort((a, b) => {
      const da = Math.abs((draftBaseValue(a)) - v1);
      const db = Math.abs((draftBaseValue(b)) - v1);
      return da - db;
    });
    const top = rest.slice(0, Math.min(6, rest.length));
    const c2 = top[Math.floor(Math.random() * top.length)] || rest[0];
    return c2 ? [cloneCard(c1), cloneCard(c2)] : null;
  }

  function generatePairForPlayer(step, currentDeck, roll) {
    const used = new Set((currentDeck || []).map(cardKey));

    // Крок 1: 2 карти ШКОДИ (Зелена r=0 або Синя r=1, однакова рідкість)
    if (step === 1) {
      const r = roll < 0.55 ? 0 : 1;
      return pickTwoFromSamePool(getEntries("dmg", r), used) || [{ t: "d", r }, { t: "p", r }];
    }

    // Крок 2: 2 карти ЛІКУВАННЯ (Зелена r=0, Синя r=1 або Фіолетова r=2, однакова рідкість)
    if (step === 2) {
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
      const r = roll < 0.28 ? 4 : roll < 0.75 ? 3 : 2;
      return pickTwoFromSamePool(getEntries("dmg", r), used) || [{ t: "d", r }, { t: "p", r }];
    }

    // Крок 5 («Козир Лікування»): 2 сильні карти ЛІКУВАННЯ (r = 2, 3 або 4) — друга згорає
    if (step === 5) {
      const r = roll < 0.26 ? 4 : roll < 0.68 ? 3 : 2;
      return pickTwoFromSamePool(getEntries("heal", r), used) || [{ t: "h", r }, { t: "g", r }];
    }

    // Крок 6 («Спецкарта Мойр»): 2 СПЕЦКАРТИ однакової рідкості (r = 2, 3 або 4) — друга згорає
    const r = roll < 0.32 ? 4 : roll < 0.74 ? 3 : 2;
    return pickTwoFromSamePool(getEntries("spec", r), used) || [{ t: "s", r: 2 }, { t: "m", r: 2 }];
  }

  function generateAllStepPairs(step, nPlayers, decks) {
    const roll = Math.random();
    const out = [];
    for (let i = 0; i < nPlayers; i++) {
      out.push(generatePairForPlayer(step, decks[i] || [], roll));
    }
    return out;
  }

  // ===== РОЗУМНИЙ ШІ БОТІВ ДЛЯ ДРАФТУ =====
  function evaluateDraftCard(card, currentDeck) {
    const deck = currentDeck || [];
    const t = card.t;
    const baseVal = draftBaseValue(card);
    let score = baseVal + (card.r + 1) * 4.5;

    const healCount = deck.filter(c => HEAL_CARDS.includes(c.t)).length;
    const hasPoisonOrBleed = deck.some(c => POISON_BLEED_KEYS.includes(c.t));
    const hasGorgonDet = deck.some(c => c.t === "Й");
    const isHeal = HEAL_CARDS.includes(t);

    if (isHeal) {
      if (healCount === 0) score += 16;
      else if (healCount === 1) score += 8;
      else if (healCount >= 2) score += 3;
      if ("nΩrBTчшщпфц".includes(t)) score += 8;
      if ("лмиз".includes(t)) score += 5;
      if (t === "ф" && healCount >= 1) score += 6;
      if (t === "щ" && healCount >= 1) score += 7;
      if (t === "м" && deck.some(x => x.r <= 1)) score += 7;
    }

    if (t === "Й") score += hasPoisonOrBleed ? 18 : 2;
    if (POISON_BLEED_KEYS.includes(t) && hasGorgonDet) score += 13;
    if ((t === "Q" || t === "λ") && hasPoisonOrBleed) score += 9;

    if (t === "И") score += 9;
    if (t === "W") score += 6;
    if (t === "Т") score += 14;
    if (t === "Н" || t === "А" || t === "е") score += 4;
    if (t === "N") score += 22;
    if (t === "Ґ") score += 12;
    if (t === "Є") score += 11;
    if (t === "Ї") score += 8;
    if (t === "Л") score += 9;
    if (t === "o" || t === "ξ" || t === "ω" || t === "Χ") score += 11;
    if (t === "s" || t === "m" || t === "Ξ") score += 16;
    if (t === "z" || t === "i" || t === "Λ" || t === "e" || t === "c" || t === "Υ" || t === "Σ" || t === "Θ") score += 13;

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
    _introPlaying = false;
    _needsIntro = false;
    _resolvingStep = 0;
    _prevSlotCounts = { dmgOwn: 0, dmgFoe: 0, healOwn: 0, healFoe: 0, specOwn: 0 };
    clearIntroTimers();
    stopTimerLoop();
    detachFirebase();
    document.querySelectorAll(".dr-fly-clone").forEach(el => el.remove());
    const ov = $("draft-ov");
    if (ov) {
      ov.classList.remove("dr-ov-enter", "dr-intro-seq", "dr-step-enter");
      if (hideUi) {
        ov.classList.remove("open");
        ov.setAttribute("aria-hidden", "true");
        ov.innerHTML = "";
      }
    }
    if (hideUi && typeof window.syncBattleChrome === "function") window.syncBattleChrome();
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

  function renderSlots63Html(prevCounts = null) {
    const st = _slotState || emptySlotState();
    const dmgArr = [];
    for (let i = 0; i < 6; i++) {
      const own = st.dmgOwn[i];
      const foeIdx = 5 - i;
      const foe = st.dmgFoe[foeIdx];
      const justOwn = !!(prevCounts && own && i >= prevCounts.dmgOwn);
      const justFoe = !!(prevCounts && !own && foe && foeIdx >= prevCounts.dmgFoe);
      if (own) {
        const col = (R[own.r] && R[own.r].c) || "#ff4769";
        dmgArr.push(`<div class="dr-slot filled-own slot-dmg${justOwn ? " slot-just-filled" : ""}" data-dmg-slot="${i}" style="--rc:${col};--slot-i:${i}" title="Твоя карта шкоди"></div>`);
      } else if (foe) {
        const col = (R[foe.r] && R[foe.r].c) || "#a855f7";
        dmgArr.push(`<div class="dr-slot filled-foe slot-dmg${justFoe ? " slot-just-filled" : ""}" data-dmg-slot="${i}" style="--rc:${col};--slot-i:${i}" title="Шкода від суперника">${UI_IC.thread}</div>`);
      } else {
        dmgArr.push(`<div class="dr-slot slot-dmg" data-dmg-slot="${i}" style="--slot-i:${i}"></div>`);
      }
    }

    const healArr = [];
    for (let i = 0; i < 3; i++) {
      const own = st.healOwn[i];
      const foeIdx = 2 - i;
      const foe = st.healFoe[foeIdx];
      const justOwn = !!(prevCounts && own && i >= prevCounts.healOwn);
      const justFoe = !!(prevCounts && !own && foe && foeIdx >= prevCounts.healFoe);
      if (own) {
        const col = (R[own.r] && R[own.r].c) || "#34d399";
        healArr.push(`<div class="dr-slot filled-own slot-sup${justOwn ? " slot-just-filled" : ""}" data-heal-slot="${i}" style="--rc:${col};--slot-i:${6 + i}" title="Твоя карта лікування"></div>`);
      } else if (foe) {
        const col = (R[foe.r] && R[foe.r].c) || "#2dd4bf";
        healArr.push(`<div class="dr-slot filled-foe slot-sup${justFoe ? " slot-just-filled" : ""}" data-heal-slot="${i}" style="--rc:${col};--slot-i:${6 + i}" title="Лікування від суперника">${UI_IC.thread}</div>`);
      } else {
        healArr.push(`<div class="dr-slot slot-sup" data-heal-slot="${i}" style="--slot-i:${6 + i}"></div>`);
      }
    }

    const specOwn = st.specOwn[0];
    const justSpec = !!(prevCounts && specOwn && prevCounts.specOwn === 0);
    const specSlot = specOwn
      ? `<div class="dr-slot filled-own slot-spec${justSpec ? " slot-just-filled" : ""}" data-spec-slot="0" style="--rc:${(R[specOwn.r] && R[specOwn.r].c) || "#f59e0b"};--slot-i:9" title="Твоя спецкарта"></div>`
      : `<div class="dr-slot slot-spec" data-spec-slot="0" style="--slot-i:9"></div>`;

    const dmgCnt = st.dmgOwn.length + st.dmgFoe.length;
    const healCnt = st.healOwn.length + st.healFoe.length;
    const specCnt = st.specOwn.length;

    return `
      <div class="dr-slots-63">
        <div class="dr-slot-group grp-dmg" style="--grp-i:0">
          <div class="dr-grp-lbl">${UI_IC.swords}<span>ШКОДА <b>${dmgCnt}/6</b></span></div>
          <div class="dr-grp-row g-6">${dmgArr.join("")}</div>
        </div>
        <div class="dr-slot-sep" aria-hidden="true">+</div>
        <div class="dr-slot-group grp-sup" style="--grp-i:1">
          <div class="dr-grp-lbl">${UI_IC.heartGreen}<span>ЛІКУВАННЯ <b>${healCnt}/3</b></span></div>
          <div class="dr-grp-row g-3">${healArr.join("")}</div>
        </div>
        <div class="dr-slot-sep" aria-hidden="true">+</div>
        <div class="dr-slot-group grp-spec" style="--grp-i:2">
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

    return order.map((idx, orderIdx) => {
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
        <div class="dr-foe-chip ${_n >= 5 ? "compact" : ""} ${isTgt ? "is-target" : ""} ${isReady ? "is-ready" : ""}" data-foe-idx="${idx}" style="--foe-i:${orderIdx}">
          <span class="dr-foe-av">${av}</span>
          <span>${esc(pl.name)}</span>
          <span class="dr-foe-tag">${isReady ? "Готово" : (isTgt ? "Отримає" : sideLabel)}</span>
        </div>
      `;
    }).join("");
  }

  function updateFoesReadyInPlace(readyMap = {}) {
    const foesRow = $("dr-foes-row");
    if (!foesRow) return;
    const passTgt = getPassTarget(_myIdx, _step, _n);
    foesRow.querySelectorAll(".dr-foe-chip").forEach(chip => {
      const idx = Number(chip.dataset.foeIdx);
      const pl = _players[idx];
      if (!pl) return;
      const isTgt = idx === passTgt;
      const isReady = !!readyMap[pl.uid];
      chip.classList.toggle("is-target", isTgt);
      chip.classList.toggle("is-ready", isReady);
      let sideLabel = "Суперник";
      if (_n >= 3) {
        if (idx === (_myIdx + 1) % _n) sideLabel = "Зліва";
        else if (idx === (_myIdx - 1 + _n) % _n) sideLabel = "Справа";
        else sideLabel = `#${idx + 1}`;
      }
      const tag = chip.querySelector(".dr-foe-tag");
      if (tag) tag.textContent = isReady ? "Готово" : (isTgt ? "Отримає" : sideLabel);
    });
  }

  function buildIntroThreadsHtml() {
    return `
      <div class="dr-intro-threads" id="dr-intro-threads" aria-hidden="true">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none">
          <path class="dr-thread-path t-gold" style="--td:40ms" d="M -60 560 C 260 410, 480 650, 740 380 S 1060 220, 1260 270"/>
          <path class="dr-thread-path t-amethyst" style="--td:110ms" d="M 1260 590 C 940 430, 720 650, 450 390 S 160 210, -60 280"/>
          <path class="dr-thread-path t-teal" style="--td:170ms" d="M -60 410 C 310 270, 560 510, 880 350 S 1100 390, 1260 330"/>
        </svg>
      </div>
    `;
  }

  function buildIntroSplashHtml() {
    const modeSub = _n === 2
      ? `Дуель 1×1 · ${TOTAL_STEPS} кроків · 10 карт`
      : `${_n} гравці · ${TOTAL_STEPS} кроків · 10 карт`;
    return `
      <div class="dr-intro-splash" id="dr-intro-splash" aria-hidden="true">
        <div class="dr-splash-emblem">${UI_IC.moiraiDraft}</div>
        <div class="dr-splash-kicker">НИТКИ ДОЛІ</div>
        <div class="dr-splash-title">ВИБІР МОЙР</div>
        <div class="dr-splash-rule"></div>
        <div class="dr-splash-sub">${modeSub}</div>
      </div>
    `;
  }

  function renderDraftScreen(readyMap = {}, opts = {}) {
    const ov = $("draft-ov");
    if (!ov || !_active) return;

    clearIntroTimers();
    ov.classList.remove("dr-intro-seq", "dr-step-enter");

    const reduce = isReducedMotion();
    const requestedMode = opts.animMode || "none";
    const animMode = reduce ? "none" : requestedMode;
    const hidePair = !!opts.hidePair;
    const prevCounts = animMode === "step" ? _prevSlotCounts : null;
    _prevSlotCounts = getSlotCounts(_slotState);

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

    _introPlaying = (animMode === "intro" || animMode === "step");
    const shouldAnimateCards = !hidePair && (animMode === "intro" || animMode === "step");

    ov.innerHTML = `
      ${animMode === "intro" ? buildIntroThreadsHtml() : ""}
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

        <div class="dr-slots-wrap" id="dr-slots-wrap">${renderSlots63Html(prevCounts)}</div>

        <div class="dr-timer-track ${animMode === "intro" ? "is-charging" : ""}" id="dr-timer-track"><div class="dr-timer-fill" id="dr-timer-fill"></div></div>
      </div>

      <div class="dr-stage">
        <div class="dr-pair-row" id="dr-pair-row"></div>
      </div>

      <div class="dr-footer" id="dr-footer">${footerHint}</div>
      ${animMode === "intro" ? buildIntroSplashHtml() : ""}
      <div class="dr-fx-layer" id="dr-fx-layer" aria-hidden="true"></div>
    `;

    const pairRow = $("dr-pair-row");
    if (pairRow && !hidePair && myPair.length === 2) {
      myPair.forEach((card, idx) => {
        if (idx === 1) {
          pairRow.insertAdjacentHTML("beforeend", `<div class="dr-or-badge">АБО</div>`);
        }
        const col = document.createElement("div");
        col.className = "dr-choice-col";
        col.dataset.col = String(idx);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dr-card-btn";
        btn.dataset.choice = String(idx);
        btn.disabled = _locked || _introPlaying;

        const card3d = document.createElement("div");
        card3d.className = "dr-card-3d";

        const front = document.createElement("div");
        front.className = "dr-card-face dr-face-front";
        front.appendChild(cardEl(card, 0));
        card3d.appendChild(front);

        if (shouldAnimateCards) {
          const back = document.createElement("div");
          back.className = "dr-card-face dr-face-back";
          back.appendChild(makeDraftBackEl(card, sMeta.kind));
          card3d.appendChild(back);
        }

        btn.appendChild(card3d);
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

    if (animMode === "intro") {
      ov.classList.add("dr-intro-seq");
    } else if (animMode === "step") {
      ov.classList.add("dr-step-enter");
    }

    runEntranceChoreography(animMode, _sessionGen, opts.onUnlock);
  }

  function triggerCardRevealHighlight(choiceIdx, gen) {
    const ov = $("draft-ov");
    const btn = ov && ov.querySelector(`.dr-card-btn[data-choice="${choiceIdx}"]`);
    if (!ov || !btn) return;
    const frontCard = btn.querySelector(".dr-face-front .card");
    if (frontCard) {
      frontCard.classList.add("intro-sheen");
      scheduleDraft(() => {
        if (frontCard.isConnected) frontCard.classList.remove("intro-sheen");
      }, 600, gen);
    }
    const ovR = ov.getBoundingClientRect();
    const bR = btn.getBoundingClientRect();
    if (bR.width > 0) {
      const cx = bR.left - ovR.left + bR.width / 2;
      const cy = bR.top - ovR.top + bR.height / 2;
      spawnDraftSparks(cx, cy, ["#fde047", "#fffbeb", "#c084fc", "#2dd4bf"], 10, 82);
    }
  }

  function finishEntranceVisuals() {
    const ov = $("draft-ov");
    if (!ov) return;
    ov.classList.remove("dr-ov-enter", "dr-intro-seq", "dr-step-enter");
    const splash = $("dr-intro-splash");
    if (splash) splash.remove();
    const threads = $("dr-intro-threads");
    if (threads) threads.remove();
    const track = $("dr-timer-track");
    if (track) track.classList.remove("is-charging");
    ov.querySelectorAll(".dr-face-back").forEach(el => el.remove());
  }

  function unlockDraftButtons() {
    _introPlaying = false;
    const ov = $("draft-ov");
    if (!ov) return;
    const track = $("dr-timer-track");
    if (track) track.classList.remove("is-charging");
    ov.querySelectorAll(".dr-card-btn").forEach(btn => {
      btn.disabled = _locked;
    });
  }

  function runEntranceChoreography(animMode, gen, onUnlock) {
    if (animMode === "none") {
      if ($("ov")) $("ov").style.display = "none";
      finishEntranceVisuals();
      unlockDraftButtons();
      if (typeof onUnlock === "function") onUnlock();
      return;
    }

    if (animMode === "intro") {
      if (typeof snd === "function") snd("draftIntro");

      scheduleDraft(() => {
        const ov = $("draft-ov");
        if (ov) {
          const r = ov.getBoundingClientRect();
          const cx = r.width / 2;
          const cy = r.height * 0.44;
          spawnDraftRing(cx, cy, "#fde047", 170);
          spawnDraftSparks(cx, cy, ["#fde047", "#c084fc", "#2dd4bf", "#fffbeb"], 22, 130);
        }
      }, 120, gen);

      scheduleDraft(() => {
        if ($("ov")) $("ov").style.display = "none";
        const ov = $("draft-ov");
        if (ov) ov.classList.remove("dr-ov-enter");
      }, 340, gen);

      scheduleDraft(() => {
        const splash = $("dr-intro-splash");
        if (splash) splash.classList.add("is-leaving");
      }, 560, gen);

      scheduleDraft(() => {
        if (typeof snd === "function") snd("draftDeal", 0);
      }, 860, gen);

      scheduleDraft(() => {
        const splash = $("dr-intro-splash");
        if (splash) splash.remove();
        const threads = $("dr-intro-threads");
        if (threads) threads.classList.add("is-fading");
      }, 940, gen);

      scheduleDraft(() => {
        if (typeof snd === "function") snd("draftDeal", 1);
      }, 1000, gen);

      scheduleDraft(() => triggerCardRevealHighlight(0, gen), 1140, gen);
      scheduleDraft(() => triggerCardRevealHighlight(1, gen), 1280, gen);

      scheduleDraft(() => {
        unlockDraftButtons();
        if (typeof onUnlock === "function") onUnlock();
      }, 1440, gen);

      scheduleDraft(() => {
        finishEntranceVisuals();
      }, 1660, gen);
      return;
    }

    if (animMode === "step") {
      scheduleDraft(() => {
        if (typeof snd === "function") snd("draftDeal", 0);
      }, 40, gen);

      scheduleDraft(() => {
        if (typeof snd === "function") snd("draftDeal", 1);
      }, 130, gen);

      scheduleDraft(() => triggerCardRevealHighlight(0, gen), 240, gen);
      scheduleDraft(() => triggerCardRevealHighlight(1, gen), 330, gen);

      scheduleDraft(() => {
        unlockDraftButtons();
        if (typeof onUnlock === "function") onUnlock();
      }, 450, gen);

      scheduleDraft(() => {
        finishEntranceVisuals();
      }, 640, gen);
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
    clearIntroTimers();
    finishEntranceVisuals();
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
    _needsIntro = true;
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
    _prevSlotCounts = getSlotCounts(_slotState);

    const ov = $("draft-ov");
    if (ov) {
      ov.classList.add("open");
      if (!isReducedMotion()) ov.classList.add("dr-ov-enter");
      ov.setAttribute("aria-hidden", "false");
    }
    if (isReducedMotion() && $("ov")) $("ov").style.display = "none";
    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();

    beginOfflineStep();
  }

  function beginOfflineStep() {
    if (!_active || _online) return;
    _locked = false;
    _pairs = generateAllStepPairs(_step, _n, _decks);
    const animMode = _needsIntro ? "intro" : "step";
    _needsIntro = false;
    const gen = _sessionGen;

    renderDraftScreen({}, {
      animMode,
      onUnlock: () => {
        if (!_active || gen !== _sessionGen || _locked) return;
        _stepEndsAt = Date.now() + STEP_MS;
        startStepTimer(() => {
          if (!_active || gen !== _sessionGen || _locked) return;
          const autoIdx = Math.floor(Math.random() * 2);
          onPlayerPick(autoIdx);
        });
      }
    });
  }

  async function onPlayerPick(choiceIdx) {
    if (!_active || _locked || _introPlaying) return;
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
      renderDraftScreen({}, { animMode: "none", hidePair: true });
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
      avatarId: s.avatarId || "",
      bannerIdx: Number(s.banner) || 0,
      bannerId: s.bannerId || "",
      avatarFrame: s.avatarFrame || "none",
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
      stepEndsAt: Date.now() + STEP_MS + 2200,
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
    _needsIntro = true;
    _prevSlotCounts = getSlotCounts(emptySlotState());

    const ov = $("draft-ov");
    if (ov) {
      ov.classList.add("open");
      if (!isReducedMotion()) ov.classList.add("dr-ov-enter");
      ov.setAttribute("aria-hidden", "false");
    }
    const gen = _sessionGen;
    if (isReducedMotion()) {
      if ($("ov")) $("ov").style.display = "none";
    } else {
      scheduleDraft(() => {
        if ($("ov")) $("ov").style.display = "none";
      }, 340, gen);
    }
    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();

    const ref = DCARD_FB.db.ref(`rooms/${roomId}/draft`);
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
      clearIntroTimers();
      finishEntranceVisuals();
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

      const leftNow = _stepEndsAt - Date.now();
      let animMode = "none";
      if (!_locked) {
        if (_needsIntro && stepNum === 1 && leftNow > 4500) animMode = "intro";
        else if (leftNow > 1500) animMode = "step";
      }
      _needsIntro = false;

      renderDraftScreen(readyMap, {
        animMode,
        onUnlock: () => {
          if (!_active || gen !== _sessionGen || _step !== stepNum) return;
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
        }
      });

      if (_isHost) {
        const botBaseDelay = (stepNum === 1 && animMode === "intro") ? 1700 : 480;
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
            }, botBaseDelay + idx * 140);
          }
        });
      }
    } else {
      updateFoesReadyInPlace(readyMap);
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
          stepEndsAt: Date.now() + STEP_MS + 750,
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
          avatarId: p.avatarId || "",
          bannerIdx: Number(p.bannerIdx) || 0,
          bannerId: p.bannerId || "",
          avatarFrame: p.avatarFrame || "none",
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
          refills: {},
          leftUids: {}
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
