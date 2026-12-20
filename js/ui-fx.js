/* ==========================================================================
   DCARD V107 — CYBER-OLYMPUS UI MICRO-INTERACTIONS (PURE VANILLA JS)
   1. 3D-нахил + динамічний світловий відблиск (glare) артефактів
   2. Ковзаючий активний індикатор під вкладками модальних вікон
      (підтримує як статичні вкладки, так і повний innerHTML-перерендер)
   Жодних змін у бойовій логіці, Firebase чи існуючих обробниках подій.
   ========================================================================== */
(function () {
  "use strict";

  const finePointerMq = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;
  const reducedMotionMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function canAnimate3D() {
    if (reducedMotionMq && reducedMotionMq.matches) return false;
    if (finePointerMq && !finePointerMq.matches) return false;
    const b = document.body;
    if (!b) return false;
    if (b.classList.contains("gfx-no-card-idle") || b.classList.contains("gfx-no-particles")) return false;
    return window.innerWidth >= 960;
  }

  /* ------------------------------------------------------------------------
     1. 3D-НАХИЛ ТА РУХОМИЙ СВІТЛОВИЙ ВІДБЛИСК НА .ol-relic
     ------------------------------------------------------------------------ */
  let activeCard = null;
  let pendingEvt = null;
  let tiltRaf = 0;

  function resetCard(card) {
    if (!card) return;
    card.classList.remove("is-tilting");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--glare-op", "0");
  }

  function applyTiltFrame() {
    tiltRaf = 0;
    if (!pendingEvt || !activeCard) return;
    if (!canAnimate3D()) {
      resetCard(activeCard);
      activeCard = null;
      pendingEvt = null;
      return;
    }

    const rect = activeCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(1, (pendingEvt.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (pendingEvt.clientY - rect.top) / rect.height));

    const rotY = (px - 0.5) * 11;
    const rotX = (0.5 - py) * 9.5;

    activeCard.classList.add("is-tilting");
    activeCard.style.setProperty("--rx", rotX.toFixed(2) + "deg");
    activeCard.style.setProperty("--ry", rotY.toFixed(2) + "deg");
    activeCard.style.setProperty("--glare-op", "1");
    pendingEvt = null;
  }

  document.getElementById("bento-root")?.addEventListener("pointermove", function (ev) {
    const card = ev.target && ev.target.closest ? ev.target.closest("#bento-root .ol-relic") : null;
    if (card !== activeCard) {
      if (activeCard) resetCard(activeCard);
      activeCard = card;
    }
    if (!card || !canAnimate3D()) return;
    pendingEvt = ev;
    if (!tiltRaf) {
      tiltRaf = window.requestAnimationFrame(applyTiltFrame);
    }
  }, { passive: true });

  document.getElementById("bento-root")?.addEventListener("pointerleave", function () {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  });

  window.addEventListener("blur", function () {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  });

  /* ------------------------------------------------------------------------
     2. КОВЗАЮЧИЙ АКТИВНИЙ ІНДИКАТОР ПІД ВКЛАДКАМИ (.co-tab-glider)
     ------------------------------------------------------------------------ */
  const tabPanels = {
    ".set-tabs": ".set-pane.act",
    ".net-tabs": "#net-modal-body",
    ".mkt-tabs": "#mkt-body",
    ".prof-wardrobe-tabs": ".pw-pane.act",
    ".prof-wardrobe-filters": ".pw-pane.act",
    ".cx-tabs": "#cx-shelves",
    ".cx-rarity-bar": "#cx-shelves",
    ".db-cat-tabs": "#db-catalog",
    ".db-rar-pills": "#db-catalog",
    ".ol-header nav": ""
  };
  const TAB_BAR_SELECTOR = Object.keys(tabPanels).join(",");
  const ACTIVE_TAB_SELECTOR = ':scope > button:is(.act,.is-active,[aria-current="page"])';
  const activeMotion = new Map();

  function motionEnabled() {
    return !!Element.prototype.animate && !reducedMotionMq?.matches &&
      !document.body.classList.contains("gfx-no-particles");
  }

  function reveal(node, direction = 0, delay = 0) {
    if (!node || !motionEnabled() || !node.getClientRects().length) return;
    const light = document.body.classList.contains("perf-vfx-reduced");
    const shift = direction ? `${direction * 15}px 0` : "0 7px";
    const running = activeMotion.get(node);
    running?.cancel();
    const animation = node.animate([
      { opacity: running ? .78 : .4, translate: light ? "none" : shift },
      { opacity: 1, translate: "none" }
    ], {
      id: "dcard-reveal", duration: light ? 120 : 215, delay, fill: "backwards",
      easing: "cubic-bezier(.19,.75,.26,1)"
    });
    trackMotion(node, animation);
  }

  function trackMotion(node, animation) {
    activeMotion.set(node, animation);
    function release() {
      if (activeMotion.get(node) === animation) activeMotion.delete(node);
    }
    animation.finished.then(release, release);
  }

  function revealPanel(panel, direction) {
    if (!panel || !motionEnabled()) return;
    reveal(panel, direction);
    if (document.body.classList.contains("perf-vfx-reduced")) return;
    const items = panel.querySelectorAll(".cx-item,.db-card-tile,.set-section,.agora-list > button,.pw-pane > div > button,.net-rooms-list > button,.prof-stat-tile,.lb-row");
    for (let i = 0; i < Math.min(6, items.length); i++) reveal(items[i], 0, i * 18);
  }

  function stopMotion() {
    if (!motionEnabled()) for (const animation of activeMotion.values()) animation.cancel();
  }
  reducedMotionMq?.addEventListener?.("change", stopMotion);

  const lastGliderPos = new Map();

  function getBarKey(bar) {
    if (bar.id) return bar.id;
    const host = bar.closest("[id]");
    return (host ? host.id : "root") + ":" + bar.className.split(/\s+/)[0];
  }

  function applyGliderTransform(glider, x, y, w) {
    glider.style.opacity = "1";
    glider.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${w})`;
  }

  function syncTabBar(bar) {
    if (!bar) return;
    const active = bar.querySelector(ACTIVE_TAB_SELECTOR);
    const key = getBarKey(bar);
    const prev = lastGliderPos.get(key);
    const index = active ? Array.prototype.indexOf.call(bar.children, active) : -1;
    const selector = Object.keys(tabPanels).find(s => bar.matches(s));
    const panel = tabPanels[selector];
    if (panel && prev && prev.index !== index && index >= 0) {
      revealPanel(document.querySelector(panel), Math.sign(index - prev.index));
    }
    let glider = bar.querySelector(":scope > .co-tab-glider");
    if (!active || !active.offsetWidth) {
      if (glider) glider.style.opacity = "0";
      lastGliderPos.set(key, {index});
      return;
    }
    const isFresh = !glider;
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "co-tab-glider";
      glider.setAttribute("aria-hidden", "true");
      bar.appendChild(glider);
    }
    const targetW = Math.max(16, active.offsetWidth - 12);
    const targetX = active.offsetLeft + 6;
    const targetY = active.offsetTop + active.offsetHeight - 3;

    applyGliderTransform(glider, targetX, targetY, targetW);
    if (isFresh && prev?.w && prev.index !== index && motionEnabled()) {
      trackMotion(glider, glider.animate([
        {transform:`translate3d(${prev.x}px,${prev.y}px,0) scaleX(${prev.w})`},
        {transform:glider.style.transform}
      ], {duration:210, easing:"ease-out"}));
    } else if (prev && prev.index !== index) {
      activeMotion.get(glider)?.cancel();
    }

    lastGliderPos.set(key, { index, x: targetX, y: targetY, w: targetW });
  }

  let tabSyncRaf = 0;
  function scheduleSyncAllTabs() {
    if (tabSyncRaf) return;
    tabSyncRaf = window.requestAnimationFrame(function () {
      tabSyncRaf = 0;
      document.querySelectorAll(TAB_BAR_SELECTOR).forEach(syncTabBar);
    });
  }

  document.fonts?.ready.then(scheduleSyncAllTabs);

  window.addEventListener("resize", scheduleSyncAllTabs, { passive: true });

  const collapsibleBindings = new WeakMap();

  /**
   * Binds a passive, rAF-throttled scroll listener that toggles `.is-collapsed`
   * on `headerEl` when `scrollEl.scrollTop` crosses hysteresis thresholds.
   * Re-binding the same `scrollEl` cleans up the previous listener first.
   */
  window.DCARD_bindCollapsibleHeader = function (scrollEl, headerEl, opts) {
    if (!scrollEl || !headerEl) return function () {};
    const prev = collapsibleBindings.get(scrollEl);
    if (prev && typeof prev.cleanup === "function") {
      prev.cleanup();
    }

    const collapseAt = (opts && typeof opts.collapseAt === "number" && Number.isFinite(opts.collapseAt))
      ? opts.collapseAt
      : 40;
    const expandAt = (opts && typeof opts.expandAt === "number" && Number.isFinite(opts.expandAt))
      ? opts.expandAt
      : 15;

    let rafId = 0;
    let disposed = false;

    function syncCollapsedState() {
      if (disposed) return;
      const st = scrollEl.scrollTop || 0;
      if (st > collapseAt) {
        headerEl.classList.add("is-collapsed");
      } else if (st < expandAt) {
        headerEl.classList.remove("is-collapsed");
      }
    }

    function onScroll() {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = 0;
        syncCollapsedState();
      });
    }

    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    syncCollapsedState();

    let entry = null;
    function cleanup() {
      if (disposed) return;
      disposed = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      scrollEl.removeEventListener("scroll", onScroll, { passive: true });
      if (entry && collapsibleBindings.get(scrollEl) === entry) {
        collapsibleBindings.delete(scrollEl);
      }
    }

    entry = { headerEl: headerEl, cleanup: cleanup };
    collapsibleBindings.set(scrollEl, entry);
    return cleanup;
  };

  function bindSettingsCollapsible() {
    const setScroll = document.querySelector("#settings-ov .set-body");
    const setHead = document.querySelector("#settings-ov .set-head");
    if (setScroll && setHead) {
      window.DCARD_bindCollapsibleHeader(setScroll, setHead);
    }
  }

  function initObservers() {
    const watchIds = ["settings-ov", "net-ov", "market-ov", "profile-ov", "codex-ov", "deckbuilder-ov"];
    const mo = new MutationObserver(scheduleSyncAllTabs);
    watchIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        mo.observe(el, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
      }
    });
    const home = document.getElementById("bento-root");
    if (home) mo.observe(home, {attributeFilter:["aria-current"], childList:true, subtree:true});
    const openings = {
      "settings-ov": ".set-pane.act", "profile-ov": ".prof-modal-body",
      "net-ov": "#net-modal-body", "market-ov": "#mkt-body",
      "codex-ov": "#cx-shelves", "deckbuilder-ov": "#db-catalog",
      "campaign-ov": ".at-head", "glory-ov": ".glory-nodes-row"
    };
    const openPanels = new WeakSet();
    const onOpen = new MutationObserver(records => {
      for (const {target} of records) {
        if (!target.matches(".open,.show")) openPanels.delete(target);
        else if (!openPanels.has(target)) {
          openPanels.add(target);
          revealPanel(target.querySelector(openings[target.id]), 0);
        }
      }
    });
    for (const id of Object.keys(openings)) {
      const overlay = document.getElementById(id);
      if (overlay) onOpen.observe(overlay, {attributeFilter:["class"]});
    }
    new MutationObserver(records => {
      stopMotion();
      if (!document.body.dataset.hall && records.some(r => r.attributeName === "data-hall")) {
        reveal(document.querySelector(".ol-home .ol-fan"));
        reveal(document.querySelector(".ol-home .ol-foot"), 0, 35);
      }
    }).observe(document.body, {attributeFilter:["class","data-hall"]});
    bindSettingsCollapsible();
    scheduleSyncAllTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObservers);
  } else {
    initObservers();
  }
})();
