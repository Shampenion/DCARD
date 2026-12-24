/* ==========================================================================
   DCARD V86 — PERFORMANCE, LIFECYCLE & CLEANUP CORE (js/perf.js)
   1. MatchCleanup  — єдиний менеджер таймерів, RAF, Firebase, DOM та VFX
   2. FrameLimiter  — дельта-тайм обмежувач FPS (30 / 45 / 60, макс. 60)
   3. SVG_CACHE     — кешування SVG-іконок карт, сорочок, рамок та статусів
   4. Visibility    — автопауза VFX, CSS-анімацій та AudioContext при згортанні
   5. ExitGuard     — захист від випадкового виходу (Пауза + popstate guard)
   ========================================================================== */
(function () {
  "use strict";

  const _nativeSetTimeout = window.setTimeout.bind(window);
  const _nativeClearTimeout = window.clearTimeout.bind(window);
  const _nativeSetInterval = window.setInterval.bind(window);
  const _nativeClearInterval = window.clearInterval.bind(window);
  const _nativeRAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (cb => _nativeSetTimeout(() => cb(performance.now()), 16));
  const _nativeCAF = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : _nativeClearTimeout;

  // =========================================================================
  // 1. VFX LAYER (єдиний GPU-ізольований шар для всіх частинок і снарядів)
  // =========================================================================
  let _vfxLayerEl = null;
  function getVfxLayer() {
    if (_vfxLayerEl && _vfxLayerEl.isConnected) return _vfxLayerEl;
    let el = document.getElementById("vfx-layer");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "vfx-layer";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    _vfxLayerEl = el;
    return el || document.body;
  }

  // =========================================================================
  // 2. MATCH CLEANUP MANAGER (жорстке очищення всіх ресурсів матчу й драфту)
  // =========================================================================
  const _intervals = new Set();
  const _timeouts = new Set();
  const _rafIds = new Set();
  const _firebaseListeners = [];
  const _domListeners = [];
  const _vfxNodes = new Set();
  const _cleanups = new Set();

  const MatchCleanup = {
    setTimeout(fn, ms) {
      let id = 0;
      id = _nativeSetTimeout(() => {
        _timeouts.delete(id);
        try { fn(); } catch (err) { console.warn("[MatchCleanup] timeout error:", err); }
      }, ms);
      _timeouts.add(id);
      return id;
    },

    clearTimeout(id) {
      if (id == null) return;
      _timeouts.delete(id);
      _nativeClearTimeout(id);
    },

    setInterval(fn, ms) {
      const id = _nativeSetInterval(() => {
        try { fn(); } catch (err) { console.warn("[MatchCleanup] interval error:", err); }
      }, ms);
      _intervals.add(id);
      return id;
    },

    clearInterval(id) {
      if (id == null) return;
      _intervals.delete(id);
      _nativeClearInterval(id);
    },

    requestAnimationFrame(fn) {
      let id = 0;
      id = _nativeRAF((ts) => {
        _rafIds.delete(id);
        try { fn(ts); } catch (err) { console.warn("[MatchCleanup] raf error:", err); }
      });
      _rafIds.add(id);
      return id;
    },

    cancelAnimationFrame(id) {
      if (id == null) return;
      _rafIds.delete(id);
      _nativeCAF(id);
    },

    trackFirebase(ref, event, cb, meta = null) {
      if (!ref || typeof ref.on !== "function" || typeof cb !== "function") return null;
      const entry = { ref, event: event || "value", cb, isRoom: !!(meta && meta.isRoom) };
      _firebaseListeners.push(entry);
      if (meta?.onError) ref.on(entry.event, entry.cb, meta.onError);
      else ref.on(entry.event, entry.cb);
      return entry;
    },

    untrackFirebase(ref, event, cb) {
      const ev = event || "value";
      for (let i = _firebaseListeners.length - 1; i >= 0; i--) {
        const it = _firebaseListeners[i];
        if (it.ref === ref && (!cb || it.cb === cb) && it.event === ev) {
          try { it.ref.off(it.event, it.cb); } catch (_) {}
          _firebaseListeners.splice(i, 1);
        }
      }
      if (ref && typeof ref.off === "function") {
        try { cb ? ref.off(ev, cb) : ref.off(ev); } catch (_) {}
      }
    },

    trackDom(target, event, handler, opts) {
      if (!target || typeof target.addEventListener !== "function") return;
      target.addEventListener(event, handler, opts);
      _domListeners.push({ target, event, handler, opts });
    },

    untrackDom(target, event, handler, opts) {
      for (let i = _domListeners.length - 1; i >= 0; i--) {
        const it = _domListeners[i];
        if (it.target === target && it.event === event && (!handler || it.handler === handler)) {
          try { it.target.removeEventListener(it.event, it.handler, it.opts); } catch (_) {}
          _domListeners.splice(i, 1);
        }
      }
    },

    trackVfx(el) {
      if (!el) return el;
      if (el.classList) el.classList.add("vfx-node");
      // Частина ефектів видаляє вузол після завершення обіцянки анімації.
      if (_vfxNodes.size >= 64 && _vfxNodes.size % 32 === 0) {
        _vfxNodes.forEach(node => { if (!node.isConnected) _vfxNodes.delete(node); });
      }
      _vfxNodes.add(el);
      return el;
    },

    untrackVfx(el) {
      if (!el) return;
      _vfxNodes.delete(el);
    },

    onDestroy(fn) {
      if (typeof fn === "function") _cleanups.add(fn);
      return () => _cleanups.delete(fn);
    },

    clearVfx() {
      _vfxNodes.forEach(el => {
        try {
          if (el.getAnimations) el.getAnimations().forEach(a => a.cancel());
          if (el.style) el.style.willChange = "";
          if (el.parentNode) el.parentNode.removeChild(el);
        } catch (_) {}
      });
      _vfxNodes.clear();

      const layer = document.getElementById("vfx-layer");
      if (layer) {
        while (layer.firstChild) {
          const ch = layer.firstChild;
          try { if (ch.getAnimations) ch.getAnimations().forEach(a => a.cancel()); } catch (_) {}
          layer.removeChild(ch);
        }
      }

      // Прибираємо будь-які транзитні VFX-вузли, що могли бути змонтовані поза #vfx-layer
      const orphans = document.querySelectorAll(
        ".vfx-node, .fxs, .pt, .pop, .slash, .dr-fly-clone, .tartarus-debris-layer, .pl-molten-cracks, .emote-bubble, .ult-banner, .ult-card-pop, .tbl-ripple, .ult-ov"
      );
      orphans.forEach(el => {
        try {
          if (el.getAnimations) el.getAnimations().forEach(a => a.cancel());
          el.remove();
        } catch (_) {}
      });

      const fl = document.getElementById("fl");
      if (fl && fl.getAnimations) fl.getAnimations().forEach(a => a.cancel());
      if (typeof window.auraKillAll === "function") {
        try { window.auraKillAll(); } catch (_) {}
      }
      if (typeof window.hideTip === "function") {
        try { window.hideTip(); } catch (_) {}
      }
      if (typeof window.clearGhosts === "function") {
        try { window.clearGhosts(); } catch (_) {}
      }
    },

    destroyAll(opts = {}) {
      // 1. Зупинка інтервалів
      _intervals.forEach(id => _nativeClearInterval(id));
      _intervals.clear();

      // 2. Зупинка таймаутів
      _timeouts.forEach(id => _nativeClearTimeout(id));
      _timeouts.clear();

      // 3. Скасування всіх RAF-циклів матчу
      _rafIds.forEach(id => _nativeCAF(id));
      _rafIds.clear();

      // 4. Відписка від усіх слухачів Firebase RTDB (якщо keepOnlineRoom=true — зберігаємо room-слухач для наступного раунду турніру)
      for (let i = _firebaseListeners.length - 1; i >= 0; i--) {
        const it = _firebaseListeners[i];
        if (opts.keepOnlineRoom && it.isRoom) continue;
        try { it.ref.off(it.event, it.cb); } catch (_) {}
        _firebaseListeners.splice(i, 1);
      }

      // 5. Зняття всіх DOM-слухачів матчу
      for (let i = _domListeners.length - 1; i >= 0; i--) {
        const it = _domListeners[i];
        try { it.target.removeEventListener(it.event, it.handler, it.opts); } catch (_) {}
      }
      _domListeners.length = 0;

      // 6. Спеціалізовані teardown-хуки
      const hooks = Array.from(_cleanups);
      _cleanups.clear();
      hooks.forEach(fn => {
        try { fn(opts); } catch (err) { console.warn("[MatchCleanup] teardown error:", err); }
      });

      // 7. Очищення VFX-контейнера, таймерів рушія та підмодулів
      this.clearVfx();
      const intro = document.getElementById("arena-announce");
      if (intro) {
        intro.style.display = "none";
        intro.className = "";
        intro.replaceChildren();
      }
      if (typeof window.clearTurnTimer === "function") {
        try { window.clearTurnTimer(); } catch (_) {}
      }
      if (typeof window.clearOnlineTourTimer === "function") {
        try { window.clearOnlineTourTimer(); } catch (_) {}
      }
      if (typeof window.hideEndOverlays === "function") {
        try { window.hideEndOverlays(); } catch (_) {}
      }
      if (window.DraftEngine && typeof window.DraftEngine.cleanup === "function" && !opts.keepDraft) {
        try { window.DraftEngine.cleanup(true); } catch (_) {}
      }
      if (!opts.keepOnlineRoom && window.NET && window.NET.active && window.DCARD_NET && typeof window.DCARD_NET.leaveRoom === "function") {
        try { window.DCARD_NET.leaveRoom(true); } catch (_) {}
      }

      // 8. Очищення транзитних контейнерів арени (якщо виходимо в меню)
      if (!opts.keepArenaDom) {
        if (typeof window.initArenaBg === "function") window.initArenaBg(null);
        ["table", "arrows", "banner", "athena-recon", "seats", "hand", "ring", "sn-scene", "log"].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.replaceChildren();
        });
        const hand = document.getElementById("hand");
        if (hand) {
          hand.className = "off";
          hand._handSig = "";
        }
        const recon = document.getElementById("athena-recon");
        if (recon) recon.classList.remove("show");
        const reforge = document.getElementById("reforge-bar");
        if (reforge) reforge.style.display = "none";
        document.body.classList.remove("cine", "fx-victory-slowmo", "fx-tartarus-collapse");
      }
    },

    getStats() {
      // Прибираємо вже від'єднані VFX-вузли перед підрахунком
      _vfxNodes.forEach(el => { if (!el || !el.isConnected) _vfxNodes.delete(el); });
      return {
        intervals: _intervals.size,
        timeouts: _timeouts.size,
        rafIds: _rafIds.size,
        firebaseListeners: _firebaseListeners.length,
        domListeners: _domListeners.length,
        vfxNodes: _vfxNodes.size,
        cleanups: _cleanups.size
      };
    }
  };

  // =========================================================================
  // 3. FRAME LIMITER (delta-time throttle: 30 / 45 / 60 FPS, МАКСИМУМ 60)
  // =========================================================================
  const VALID_FPS = [30, 45, 60];
  let _targetFps = 60;
  let _frameMs = 1000 / 60;
  const _activeLoops = new Set();

  const FrameLimiter = {
    clampFps(v) {
      const n = Number(v);
      if (VALID_FPS.includes(n)) return n;
      if (n <= 35) return 30;
      if (n <= 52) return 45;
      return 60;
    },
    getTargetFps() { return _targetFps; },
    getFrameMs() { return _frameMs; },
    setTargetFps(fps) {
      _targetFps = this.clampFps(fps);
      _frameMs = 1000 / _targetFps;
      if (document.body) document.body.dataset.fps = String(_targetFps);
      return _targetFps;
    },

    /**
     * Запускає RAF-цикл із жорстким delta-time обмеженням до 30/45/60 FPS
     * та автопаузою при згортанні вкладки.
     */
    loop(callback, opts = {}) {
      const matchScoped = opts.matchScoped !== false;
      const pauseWhenHidden = opts.pauseWhenHidden !== false;
      let stopped = false;
      let rafId = 0;
      let lastExec = 0;
      let unregister = null;

      const scheduleNext = () => {
        if (stopped) return;
        rafId = matchScoped
          ? MatchCleanup.requestAnimationFrame(tick)
          : _nativeRAF(tick);
      };

      const tick = (now) => {
        if (stopped) return;
        if (pauseWhenHidden && document.hidden) {
          lastExec = 0;
          scheduleNext();
          return;
        }
        const elapsed = lastExec ? (now - lastExec) : _frameMs;
        // Толеранс 0.75мс компенсує незначний джиттер vsync 60Hz
        if (elapsed >= _frameMs - 0.75) {
          const dt = Math.min(0.1, Math.max(0.001, elapsed / 1000));
          lastExec = now;
          try {
            const keep = callback(now, dt);
            if (keep === false) {
              handle.stop();
              return;
            }
          } catch (err) {
            console.warn("[FrameLimiter] loop callback error:", err);
          }
        }
        scheduleNext();
      };

      const handle = {
        stop() {
          if (stopped) return;
          stopped = true;
          _activeLoops.delete(handle);
          if (unregister) unregister();
          if (rafId) {
            if (matchScoped) MatchCleanup.cancelAnimationFrame(rafId);
            else _nativeCAF(rafId);
            rafId = 0;
          }
        },
        resetClock() { lastExec = 0; }
      };

      _activeLoops.add(handle);
      if (matchScoped) unregister = MatchCleanup.onDestroy(handle.stop);
      scheduleNext();
      return handle;
    },

    /**
     * Спрощений помічник для скінченних VFX-анімацій (снаряди, орбіти):
     * викликає fn(now, dt) не частіше за поточний ліміт FPS, поки fn не поверне false.
     */
    animate(fn, opts = {}) {
      return this.loop(fn, Object.assign({ matchScoped: true, pauseWhenHidden: true }, opts));
    },

    getActiveLoopCount() {
      return _activeLoops.size;
    }
  };

  // =========================================================================
  // 4. SVG_CACHE + UNIQUIFY SVG DEFS IDS (нуль колізій <defs> на одному екрані)
  // =========================================================================
  let _svgUniqSeq = 0;
  function uniquifySvgIds(svgHtml) {
    if (!svgHtml || typeof svgHtml !== "string" || svgHtml.indexOf("id=") === -1) return svgHtml || "";
    const ids = new Set();
    svgHtml.replace(/\bid="([^"]+)"/g, (_, id) => { ids.add(id); return _; });
    if (!ids.size) return svgHtml;
    const tag = "_u" + (++_svgUniqSeq);
    let out = svgHtml;
    ids.forEach(oldId => {
      const nextId = oldId + tag;
      const esc = oldId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out
        .replace(new RegExp(`\\bid="${esc}"`, "g"), `id="${nextId}"`)
        .replace(new RegExp(`url\\(#${esc}\\)`, "g"), `url(#${nextId})`)
        .replace(new RegExp(`(xlink:)?href="#${esc}"`, "g"), `$1href="#${nextId}"`);
    });
    return out;
  }

  const _iconStrCache = new Map();
  const _backStrCache = new Map();
  const _statusStrCache = new Map();
  let _specOctCache = "";
  let _cacheHits = 0;
  let _cacheMisses = 0;

  const SVG_CACHE = {
    getIcon(t, r, resolver) {
      const key = `${t}:${r}`;
      const hit = _iconStrCache.get(key);
      if (hit !== undefined) {
        _cacheHits++;
        return uniquifySvgIds(hit);
      }
      _cacheMisses++;
      const html = typeof resolver === "function" ? resolver(t, r) : "";
      if (html) _iconStrCache.set(key, html);
      return uniquifySvgIds(html);
    },

    getBack(k, styleId, builder) {
      const key = `${k}:${styleId || "classic"}`;
      const hit = _backStrCache.get(key);
      if (hit !== undefined) {
        _cacheHits++;
        return uniquifySvgIds(hit);
      }
      _cacheMisses++;
      const html = typeof builder === "function" ? builder(k, styleId) : "";
      if (html) _backStrCache.set(key, html);
      return uniquifySvgIds(html);
    },

    getSpecOctFrame(builder) {
      if (_specOctCache) {
        _cacheHits++;
        return _specOctCache;
      }
      _cacheMisses++;
      _specOctCache = typeof builder === "function" ? builder() : "";
      return _specOctCache;
    },

    getStatus(key, builder) {
      const hit = _statusStrCache.get(key);
      if (hit !== undefined) {
        _cacheHits++;
        return hit;
      }
      _cacheMisses++;
      const html = typeof builder === "function" ? builder() : "";
      if (html) _statusStrCache.set(key, html);
      return html;
    },

    stats() {
      return {
        icons: _iconStrCache.size,
        backs: _backStrCache.size,
        statuses: _statusStrCache.size,
        specFrameCached: !!_specOctCache,
        hits: _cacheHits,
        misses: _cacheMisses
      };
    }
  };

  // =========================================================================
  // 5. VFX PARTICLE SCALING (Повна 100% / Зменшена 40% / Мінімальна)
  // =========================================================================
  function vfxParticleScale(isKeyHit = false) {
    const s = window.SETTINGS;
    if (!s) return 1;
    const lvl = s.vfxLevel || (s.particles === false ? "minimal" : "full");
    if (lvl === "minimal") return isKeyHit ? 0.25 : 0;
    if (lvl === "reduced") return 0.4;
    return 1;
  }

  // =========================================================================
  // 6. АВТОПАУЗА РЕНДЕРУ ТА АУДІО ПРИ ЗГОРТАННІ ВКЛАДКИ (visibilitychange)
  // =========================================================================
  window.DCARD_TAB_HIDDEN = !!document.hidden;
  let _audioSuspendedByTab = false;

  document.addEventListener("visibilitychange", () => {
    const hidden = !!document.hidden;
    window.DCARD_TAB_HIDDEN = hidden;
    if (document.body) {
      document.body.classList.toggle("tab-hidden", hidden);
    }

    // Призупинення / відновлення Web Audio API
    try {
      const ctx = window.AC || (typeof AC !== "undefined" ? AC : null);
      if (hidden) {
        if (ctx && ctx.state === "running") {
          ctx.suspend().catch(() => {});
          _audioSuspendedByTab = true;
        }
      } else {
        _activeLoops.forEach(h => h.resetClock());
        if (_audioSuspendedByTab && ctx && ctx.state === "suspended" && !(window.SETTINGS && window.SETTINGS.mute)) {
          ctx.resume().catch(() => {});
        }
        _audioSuspendedByTab = false;
      }
    } catch (_) {}

    // Призупинення / відновлення SMIL-анімації кільця арени
    const ringSvg = document.getElementById("ring");
    if (ringSvg && typeof ringSvg.pauseAnimations === "function") {
      try {
        const allowArenaAnim = !window.SETTINGS || window.SETTINGS.arenaBgAnim !== false;
        const inBattle = isBattleActiveNow();
        if (hidden || !allowArenaAnim || !inBattle) ringSvg.pauseAnimations();
        else ringSvg.unpauseAnimations();
      } catch (_) {}
    }
  });

  // Автопауза фонових ефектів при відкритті повноекранних модальних вікон (Кодекс, Профіль, Кампанія, Слава, Ринок, Налаштування, Сервери, Зала Слави, Пауза)
  function syncModalPauseClass() {
    if (!document.body) return;
    const ids = ["codex-ov", "profile-ov", "campaign-ov", "glory-ov", "pause-ov", "market-ov", "settings-ov", "net-ov", "leaderboard-ov"];
    const anyOpen = ids.some(id => {
      const el = document.getElementById(id);
      return !!(el && (el.classList.contains("open") || el.classList.contains("show")));
    });
    document.body.classList.toggle("modal-open", anyOpen);
  }
  if (typeof MutationObserver !== "undefined") {
    const wireModalObserver = () => {
      const obs = new MutationObserver(syncModalPauseClass);
      ["codex-ov", "profile-ov", "campaign-ov", "glory-ov", "pause-ov", "market-ov", "settings-ov", "net-ov", "leaderboard-ov"].forEach(id => {
        const el = document.getElementById(id);
        if (el) obs.observe(el, { attributes: true, attributeFilter: ["class"] });
      });
      syncModalPauseClass();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireModalObserver, { once: true });
    else wireModalObserver();
  }

  // =========================================================================
  // 7. EXIT GUARD (history.pushState / popstate + Пауза + Підтвердження виходу)
  // =========================================================================
  let _guardArmed = false;
  let _wasPausedBeforeModal = false;

  function isDraftActiveNow() {
    return !!(window.DraftEngine && typeof window.DraftEngine.isActive === "function" && window.DraftEngine.isActive());
  }

  function isBattleActiveNow() {
    const ov = document.getElementById("ov");
    const menuVisible = ov && ov.style.display !== "none";
    const winShow = document.getElementById("win-ov")?.classList.contains("show");
    const loseShow = document.getElementById("lose-ov")?.classList.contains("show");
    const postMatchShow = document.getElementById("postmatch-ov")?.classList.contains("open");
    const hasPlayers = (typeof window.isActiveBattleState === "function")
      ? window.isActiveBattleState()
      : (typeof P !== "undefined" && Array.isArray(P) && P.length > 0);
    return !menuVisible && !winShow && !loseShow && !postMatchShow && hasPlayers;
  }

  function isMatchOrDraftActive() {
    return isDraftActiveNow() || isBattleActiveNow();
  }

  function syncBattleChrome() {
    const inBattle = isBattleActiveNow();
    const inDraft = isDraftActiveNow();
    const active = inBattle || inDraft;

    if (document.body) {
      document.body.classList.toggle("in-active-match", inBattle);
      document.body.classList.toggle("in-active-draft", inDraft);
    }

    const ringSvg = document.getElementById("ring");
    if (ringSvg && typeof ringSvg.pauseAnimations === "function") {
      try {
        const allowArenaAnim = !window.SETTINGS || window.SETTINGS.arenaBgAnim !== false;
        if (!inBattle || document.hidden || !allowArenaAnim) ringSvg.pauseAnimations();
        else ringSvg.unpauseAnimations();
      } catch (_) {}
    }

    const fab = document.getElementById("emote-fab");
    const panel = document.getElementById("emote-panel");
    if (fab) fab.classList.toggle("show", inBattle);
    if (!inBattle && panel) {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
    }
    const logEl = document.getElementById("log");
    const logBtn = document.getElementById("btn-log-toggle");
    if (!inBattle) {
      if (logEl) logEl.classList.remove("open");
      if (logBtn) {
        logBtn.classList.remove("act", "has-new");
        logBtn.setAttribute("aria-expanded", "false");
      }
    }

    if (active && !_guardArmed) {
      ExitGuard.arm();
    } else if (!active && _guardArmed) {
      ExitGuard.disarm();
    }
  }

  const ExitGuard = {
    isActive: isMatchOrDraftActive,
    isBattleActive: isBattleActiveNow,
    isDraftActive: isDraftActiveNow,
    syncChrome: syncBattleChrome,

    arm() {
      if (_guardArmed) return;
      _guardArmed = true;
      try {
        window.history.pushState({ dcardMatchGuard: true, ts: Date.now() }, "");
      } catch (_) {}
    },

    disarm() {
      _guardArmed = false;
      this.closePause(false);
      this.closeConfirm(false);
    },

    openPause() {
      if (isDraftActiveNow()) {
        this.openConfirm();
        return;
      }
      if (!isBattleActiveNow()) {
        if (typeof window.showMenu === "function") window.showMenu();
        return;
      }
      const ov = document.getElementById("pause-ov");
      if (!ov) {
        this.openConfirm();
        return;
      }
      const ctx = (typeof window.getPauseMatchContext === "function")
        ? window.getPauseMatchContext()
        : null;
      const isOnlineNow = ctx ? !!ctx.isOnline : !!(window.NET && window.NET.active);

      const arenaSub = document.getElementById("pause-arena-sub");
      if (arenaSub) {
        if (ctx && ctx.arenaName) {
          arenaSub.textContent = ctx.arenaRule ? `${ctx.arenaName} \u2022 ${ctx.arenaRule}` : ctx.arenaName;
        } else {
          arenaSub.textContent = "Бій призупинено. Обери наступну дію.";
        }
      }

      const onlineNote = document.getElementById("pause-online-note");
      if (onlineNote) onlineNote.style.display = isOnlineNow ? "block" : "none";

      const penaltyWarn = document.getElementById("pause-penalty-warn");
      if (penaltyWarn) {
        if (ctx && (ctx.isRanked || ctx.isTournament)) {
          penaltyWarn.textContent = (ctx.isRanked && ctx.isTournament)
            ? "Увага: капітуляція у рейтинговому турнірі зараховується як поразка й знижує рейтинг (ELO / кубки)."
            : ctx.isRanked
              ? "Увага: достроковий вихід із рейтингового бою зараховується як поразка та знімає рейтинг ELO / кубки."
              : "Увага: вихід із турнірного матчу зараховується як поразка в турнірі та впливає на кубки.";
          penaltyWarn.style.display = "block";
        } else {
          penaltyWarn.textContent = "";
          penaltyWarn.style.display = "none";
        }
      }

      const sfxToggle = document.getElementById("pause-sfx-toggle");
      if (sfxToggle) {
        sfxToggle.checked = ctx
          ? !!ctx.sfxEnabled
          : !(window.SETTINGS && window.SETTINGS.mute);
      }
      const vfxToggle = document.getElementById("pause-vfx-toggle");
      if (vfxToggle) {
        vfxToggle.checked = ctx
          ? !!ctx.vfxEnabled
          : !(window.SETTINGS && window.SETTINGS.vfxLevel === "minimal");
      }

      if (!isOnlineNow && typeof window.setMatchPaused === "function") {
        window.setMatchPaused(true);
      }
      ov.classList.add("open");
      ov.setAttribute("aria-hidden", "false");
      if (typeof window.snd === "function") window.snd("swap");
    },

    closePause(resumeGame = true) {
      const ov = document.getElementById("pause-ov");
      if (!ov || !ov.classList.contains("open")) return;
      ov.classList.remove("open");
      ov.setAttribute("aria-hidden", "true");
      if (resumeGame && !(window.NET && window.NET.active) && typeof window.setMatchPaused === "function") {
        window.setMatchPaused(false);
      }
    },

    openConfirm() {
      const ov = document.getElementById("confirm-exit-ov");
      if (!ov) return;
      const pauseOv = document.getElementById("pause-ov");
      _wasPausedBeforeModal = !!(pauseOv && pauseOv.classList.contains("open"));

      const isOnlineNow = !!(window.NET && window.NET.active);
      if (!isOnlineNow && isBattleActiveNow() && typeof window.setMatchPaused === "function") {
        window.setMatchPaused(true);
      }

      const titleEl = document.getElementById("confirm-exit-title");
      const msgEl = document.getElementById("confirm-exit-msg");
      if (titleEl) titleEl.textContent = isDraftActiveNow() ? "Покинути драфт?" : "Покинути бій?";
      if (msgEl) msgEl.textContent = "Покинути бій? Поточний прогрес матчу буде втрачено";

      ov.classList.add("open");
      ov.setAttribute("aria-hidden", "false");
      if (typeof window.snd === "function") window.snd("throw");
    },

    closeConfirm(resumeIfNotPaused = true) {
      const ov = document.getElementById("confirm-exit-ov");
      if (!ov || !ov.classList.contains("open")) return;
      ov.classList.remove("open");
      ov.setAttribute("aria-hidden", "true");
      if (resumeIfNotPaused && !_wasPausedBeforeModal && !(window.NET && window.NET.active) && typeof window.setMatchPaused === "function") {
        window.setMatchPaused(false);
      }
    },

    confirmExit() {
      this.closeConfirm(false);
      this.closePause(false);
      _guardArmed = false;
      if (typeof window.abortMatchToMenu === "function") {
        window.abortMatchToMenu();
      } else {
        MatchCleanup.destroyAll();
        const ov = document.getElementById("ov");
        if (ov) ov.style.display = "flex";
        if (typeof window.renderBentoHub === "function") window.renderBentoHub("");
      }
      syncBattleChrome();
    }
  };

  window.addEventListener("popstate", () => {
    if (isMatchOrDraftActive()) {
      // Перехоплюємо «Назад» і повертаємо sentinel state, щоб не скинути сторінку
      try {
        window.history.pushState({ dcardMatchGuard: true, ts: Date.now() }, "");
      } catch (_) {}
      ExitGuard.openConfirm();
    }
  });

  // Ініціалізація кнопок паузи та підтвердження виходу після завантаження DOM
  function bindExitModals() {
    const resumeBtn = document.getElementById("pause-resume-btn");
    const settingsBtn = document.getElementById("pause-settings-btn");
    const leaveBtn = document.getElementById("pause-leave-btn");
    const sfxToggle = document.getElementById("pause-sfx-toggle");
    const vfxToggle = document.getElementById("pause-vfx-toggle");
    const pauseOv = document.getElementById("pause-ov");
    const confirmStay = document.getElementById("confirm-exit-stay");
    const confirmGo = document.getElementById("confirm-exit-go");
    const confirmOv = document.getElementById("confirm-exit-ov");

    if (resumeBtn) resumeBtn.onclick = () => { ExitGuard.closePause(true); if (typeof window.snd === "function") window.snd("throw"); };
    if (settingsBtn) settingsBtn.onclick = () => { if (typeof window.openSettings === "function") window.openSettings(); };
    if (leaveBtn) leaveBtn.onclick = () => { ExitGuard.openConfirm(); };
    if (sfxToggle) sfxToggle.onchange = () => {
      if (typeof window.setPauseQuickSetting === "function") {
        window.setPauseQuickSetting("sfx", !!sfxToggle.checked);
      }
    };
    if (vfxToggle) vfxToggle.onchange = () => {
      if (typeof window.setPauseQuickSetting === "function") {
        window.setPauseQuickSetting("vfx", !!vfxToggle.checked);
      }
    };
    if (pauseOv) pauseOv.onclick = (ev) => { if (ev.target === pauseOv) ExitGuard.closePause(true); };

    if (confirmStay) confirmStay.onclick = () => { ExitGuard.closeConfirm(true); if (typeof window.snd === "function") window.snd("throw"); };
    if (confirmGo) confirmGo.onclick = () => { ExitGuard.confirmExit(); };
    if (confirmOv) confirmOv.onclick = (ev) => { if (ev.target === confirmOv) ExitGuard.closeConfirm(true); };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindExitModals);
  } else {
    bindExitModals();
  }

  window.MatchCleanup = MatchCleanup;
  window.FrameLimiter = FrameLimiter;
  window.SVG_CACHE = SVG_CACHE;
  window.ExitGuard = ExitGuard;
  window.getVfxLayer = getVfxLayer;
  window.vfxParticleScale = vfxParticleScale;
  window.syncBattleChrome = syncBattleChrome;
  window.uniquifySvgIds = uniquifySvgIds;
})();
