/* ==========================================================================
   DCARD V107 — CYBER-OLYMPUS UI MICRO-INTERACTIONS (PURE VANILLA JS)
   1. 3D-нахил + динамічний світловий відблиск (glare) карток режимів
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
     1. 3D-НАХИЛ ТА РУХОМИЙ СВІТЛОВИЙ ВІДБЛИСК НА .fan-artifact-card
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
    activeCard.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
    activeCard.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    activeCard.style.setProperty("--glare-op", "1");
    pendingEvt = null;
  }

  document.addEventListener("pointermove", function (ev) {
    const card = ev.target && ev.target.closest ? ev.target.closest("#bento-root .fan-artifact-card") : null;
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

  document.addEventListener("pointerleave", function () {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  }, true);

  window.addEventListener("blur", function () {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  });

  /* ------------------------------------------------------------------------
     2. КОВЗАЮЧИЙ АКТИВНИЙ ІНДИКАТОР ПІД ВКЛАДКАМИ (.co-tab-glider)
     ------------------------------------------------------------------------ */
  const TAB_BAR_SELECTOR = ".set-tabs, .net-tabs, .mkt-tabs, .pw-tabs, .cx-tabs";
  const TAB_ITEM_SELECTOR = ".set-tab, .net-tab, .mkt-tab, .pw-tab, .cx-tab";
  const ACTIVE_TAB_SELECTOR = ".set-tab.act, .net-tab.act, .mkt-tab.act, .pw-tab.act, .cx-tab.act";

  const lastGliderPos = new Map();

  function getBarKey(bar) {
    if (bar.id) return bar.id;
    const host = bar.closest("[id]");
    return (host ? host.id : "root") + ":" + bar.className.split(/\s+/)[0];
  }

  function applyGliderTransform(glider, x, w) {
    glider.style.opacity = "1";
    glider.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${w.toFixed(1)})`;
  }

  function syncTabBar(bar) {
    if (!bar) return;
    const active = bar.querySelector(ACTIVE_TAB_SELECTOR);
    let glider = bar.querySelector(":scope > .co-tab-glider");
    const isFresh = !glider;
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "co-tab-glider";
      glider.setAttribute("aria-hidden", "true");
      bar.appendChild(glider);
    }
    if (!active) {
      glider.style.opacity = "0";
      return;
    }

    const w = active.offsetWidth;
    if (!w) {
      glider.style.opacity = "0";
      return;
    }
    const targetW = Math.max(16, w - 12);
    const targetX = active.offsetLeft + 6;
    const key = getBarKey(bar);
    const prev = lastGliderPos.get(key);

    if (isFresh && prev && (Math.abs(prev.x - targetX) > 1 || Math.abs(prev.w - targetW) > 1)) {
      glider.style.transition = "none";
      applyGliderTransform(glider, prev.x, prev.w);
      void glider.offsetWidth;
      glider.style.transition = "";
      window.requestAnimationFrame(function () {
        applyGliderTransform(glider, targetX, targetW);
      });
    } else {
      applyGliderTransform(glider, targetX, targetW);
    }

    lastGliderPos.set(key, { x: targetX, w: targetW });
  }

  let tabSyncRaf = 0;
  function scheduleSyncAllTabs() {
    if (tabSyncRaf) return;
    tabSyncRaf = window.requestAnimationFrame(function () {
      tabSyncRaf = 0;
      document.querySelectorAll(TAB_BAR_SELECTOR).forEach(syncTabBar);
    });
  }

  document.addEventListener("click", function (ev) {
    const tab = ev.target && ev.target.closest ? ev.target.closest(TAB_ITEM_SELECTOR) : null;
    if (tab) {
      scheduleSyncAllTabs();
      window.setTimeout(scheduleSyncAllTabs, 40);
      window.setTimeout(scheduleSyncAllTabs, 140);
    }
  }, true);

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
    const watchIds = ["settings-ov", "net-ov", "market-ov", "profile-ov", "codex-ov"];
    const mo = new MutationObserver(scheduleSyncAllTabs);
    watchIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        mo.observe(el, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
      }
    });
    bindSettingsCollapsible();
    scheduleSyncAllTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObservers);
  } else {
    initObservers();
  }
})();
