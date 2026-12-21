(function () {
  "use strict";
  const crest = '<svg class="ui-svg" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 0l7 12-5-2v15l9-5 2-11 6 15-4-1-13 8v9l-2 7-2-7v-9L9 23l-4 1 6-15 2 11 9 5V10l-5 2z"/></svg>';
  const cog = '<svg class="ui-svg" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="16" cy="16" r="10" stroke-width="4"/><circle cx="16" cy="16" r="4" stroke-width="2"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4" stroke-width="5"/></g></svg>';
  const ring = '<svg class="ol-ring ui-svg" viewBox="0 0 48 48" aria-hidden="true"><use href="#ol-ring"/></svg>';
  const seal = '<svg class="ol-mark" viewBox="0 0 72 64" aria-hidden="true"><use href="#dcard-mark"/></svg>';
  function choices(key, values, selected) {
    const label = key === 'p' ? 'Гравців у швидкому бою' : 'Гравців у турнірі';
    return '<span class="ol-count" role="group" aria-label="'+label+'">'+values.map(n => '<button aria-label="'+n+' гравці" data-'+key+'count="'+n+'" aria-pressed="'+(n===selected)+'" class="'+(n===selected?'act':'')+'">'+n+'</button>').join("")+'</span>';
  }
  // Keep the original header and its routes. Only a section opened from home owns the bar.
  const sections = {
    "btn-campaign-open": ["campaign-ov", () => closeCampaignMap()],
    "btn-ranked-deck": ["deckbuilder-ov", () => DCARD_RANKED.closeDeckBuilder(true)],
    "btn-market-open": ["market-ov", () => DCARD_MARKET.closeMarketModal()],
    "card-codex": ["codex-ov", () => document.getElementById("cx-close").click()]
  };
  function markSection(id) {
    const root = document.getElementById("bento-root");
    if (id) document.body.dataset.hall = id;
    else delete document.body.dataset.hall;
    for (const button of root.querySelectorAll(".ol-header nav button")) {
      if (id ? button.id === id : button.hasAttribute("data-home")) button.setAttribute("aria-current","page");
      else button.removeAttribute("aria-current");
    }
  }
  function navigate(id, action) {
    const current = document.body.dataset.hall;
    if (current && current === id) return;
    if (current) {
      const [overlay, close] = sections[current];
      close();
      if (document.getElementById(overlay).classList.contains("open")) return;
    }
    markSection(sections[id] ? id : "");
    action?.();
    if (sections[id]) {
      const panel = document.getElementById(sections[id][0]);
      if (!panel.classList.contains("open")) markSection("");
      else document.getElementById(id)?.focus({preventScroll:true});
    }
  }
  const watchSections = new MutationObserver(() => {
    const id = document.body.dataset.hall;
    if (!id || document.getElementById(sections[id][0]).classList.contains("open")) return;
    markSection("");
    if (document.activeElement === document.body) document.getElementById(id)?.focus({preventScroll:true});
  });
  for (const [overlay] of Object.values(sections)) {
    watchSections.observe(document.getElementById(overlay), {attributes:true,attributeFilter:["class"]});
  }
  let lastFan = [];
  function dealFan() {
    const seen=new Set();
    const fan=[2,0,4,1,3].map((r,i)=>{
      const options=CODEX_ENTRIES.filter(c=>c.r===r && c.t!==lastFan[i]?.t && !seen.has(c.t) && NAMES[c.t]);
      const j=crypto.getRandomValues(new Uint32Array(1))[0] % options.length;
      const card=options[j] || {t:["Γ","1","Ω","i","t"][i],r};
      seen.add(card.t);
      return {t:card.t,r,name:cardName(card)};
    });
    lastFan=fan;
    return fan;
  }
  function render(root, state) {
    const lineup=dealFan();
    const {avatar, name, trophies, progress, rewards, resume, result, players, tour, draft, frame} = state;
    root.className = "ol-home";
    root.innerHTML = `
      <div class="ol-dial" aria-hidden="true">
        <svg viewBox="0 0 400 400" fill="none" stroke="currentColor">
          <circle cx="200" cy="200" r="184" stroke-dasharray="1 11.043" stroke-width="9"/>
          <circle cx="200" cy="200" r="171"/><circle cx="200" cy="200" r="158" stroke-dasharray="80 19.27"/>
          <path d="M200 2l12 30-12 16-12-16zM200 352l12 16-12 30-12-30zM2 200l30-12 16 12-16 12zM352 200l16-12 30 12-30 12z" fill="currentColor"/>
        </svg>
      </div>
      <div class="ol-table" aria-hidden="true">
        <svg preserveAspectRatio="none" viewBox="0 0 400 400" fill="none" stroke="currentColor">
          <circle cx="200" cy="200" r="191" stroke-width="5" stroke-dasharray="1 5"/>
          <circle cx="200" cy="200" r="182"/><circle cx="200" cy="200" r="140"/>
          <use href="#ol-ring" width="400" height="400"/>
        </svg>
      </div>
      <div class="ol-fan" aria-label="Артефакти">
        ${lineup.map(({t,r,name},i) => {
          const art = iconFor({t,r});
          return `<button class="ol-relic" style="--step:${i-2};--gem:${R[r].c};--order:${3-Math.abs(i-2)}" aria-label="${name}" aria-pressed="${i===2}">
            <span>${window.uniquifySvgIds ? window.uniquifySvgIds(art) : art}</span>
          </button>`;
        }).join("")}
      </div>
      <button class="ol-caption" aria-live="polite" title="Відкрити в Кодексі">${lineup[2].name}</button>
      <header class="ol-header">
        <div class="ol-brand">${seal}DCARD</div>
        <nav aria-label="Розділи">
          <button aria-current="page" data-home>Головна</button>
          <button id="btn-campaign-open">Кампанія</button>
          <button id="btn-ranked-deck">Колода</button>
          <button id="btn-market-open">Ринок</button>
          <button id="card-codex">Кодекс</button>
        </nav>
        <button id="card-settings" aria-label="Налаштування">${cog}</button>
      </header>
      <section class="ol-player">
        <button id="btn-open-profile" aria-label="Профіль гравця">
          <span class="ol-face">${avatar}<i>${frame}</i></span>
          <span><strong></strong>${UI_IC.trophy} ${trophies}</span><i class="ol-go" aria-hidden="true"></i>
        </button>
        <button id="btn-open-glory">Дорога Олімпу<i class="ol-go" aria-hidden="true"></i>${rewards ? ' · '+rewards : ''}
          <span class="ol-track"><i style="width:${progress}%"></i></span>
        </button>
      </section>
      <div class="ol-dust" aria-hidden="true">${Array.from({length:19},(_,i)=>'<i style="left:'+((37*i)%100)+'%;animation-delay:-'+i*1.37+'s"></i>').join("")}</div>
      <footer class="ol-foot">
        <div><button id="card-leaderboard">${UI_IC.trophy} Зала слави</button>
        <button id="ol-ratings">${UI_IC.crown} Рейтинг</button></div>
        <button class="ol-play" ${resume?'id="btn-resume"':'aria-controls="ol-modes" aria-expanded="false"'}>${ring}<span>${resume?'Продовжити':'До бою'}</span></button>
      </footer>
      <aside id="ol-modes" hidden role="dialog" aria-modal="true" aria-label="Вибір режиму">
        <div class="ol-heading">Обери режим<button aria-label="Закрити" data-close>×</button></div>
        <small>Проти ботів · Обери кількість гравців разом із собою</small>
        <div class="ol-paths">
          <section>
            <header><i>${UI_IC.swords}</i><strong>Швидкий бій</strong><span>Одна партія з випадковими картами</span></header>
            ${choices('p',[2,3,4],players)}
            <button id="btn-quick-fight">Почати бій</button>
          </section>
          <section>
            <header><i>${UI_IC.crown}</i><strong>Турнір</strong><span>Серія боїв до двох перемог</span></header>
            ${choices('t',[3,4],tour)}
            <button id="btn-tour-start">Почати турнір</button>
          </section>
          <section>
            <header><i>${UI_IC.thread || crest}</i><strong>Вибір Мойр</strong><span>Обирай карти перед боєм</span></header>
            <span class="ol-count" role="group" aria-label="Гравців у Виборі Мойр">
              <button data-step="-1" aria-label="Менше гравців">−</button>
              <span class="ol-party" aria-live="polite">${draft}</span>
              <button data-step="1" aria-label="Більше гравців">+</button>
            </span>
            <button id="btn-moirai-open">Обрати карти</button>
          </section>
        </div>
        <div>
          <button id="btn-online-open">${UI_IC.globe} Онлайн-лобі</button>
          <button id="btn-ranked-play">${crest} Рейтинговий бій</button>
        </div>
      </aside>`;
    root.querySelector("strong").textContent = name;
    const plate=root.querySelector("#btn-open-profile");
    if (state.banner){
      plate.style.setProperty("--plate",state.banner.bg);
      plate.style.setProperty("--rim",state.banner.border);
      plate.title="Профіль · "+state.banner.name;
    }
    const fan = root.querySelector(".ol-fan");
    const caption=root.querySelector(".ol-caption");
    caption.onclick=()=>navigate("card-codex",()=>openCodex(caption.textContent));
    fan.onclick = e => {
      const relic = e.target.closest(".ol-relic");
      if (!relic) return;
      for (const el of fan.children) el.setAttribute("aria-pressed", String(el === relic));
      caption.textContent = relic.getAttribute("aria-label");
      DCARD_RELICS.play(relic);
    };
    if (result) {
      const status = document.createElement("output");
      status.textContent = result.replace(/<[^>]*>/g,"").trim();
      root.append(status);
    }
    const play = root.querySelector(".ol-play"), panel = root.querySelector("aside");
    let entrance;
    function toggle(open) {
      entrance?.revert();
      if (open && window.gsap && SETTINGS.vfxLevel==="full" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        entrance = gsap.from(panel.querySelectorAll(".ol-paths section"),{
          y:14, duration:.27, stagger:.055, ease:"power2.out",clearProps:"transform"
        });
      }
      panel.hidden = !open;
      for (const el of root.children) if (el !== panel) el.inert = open;
      play.setAttribute("aria-expanded", String(open));
      if (open) panel.scrollTop = 0;
      (open ? panel.querySelector("#btn-quick-fight") : play).focus({preventScroll:true});
    }
    if (!resume) play.onclick = () => toggle(panel.hidden);
    root.querySelector("[data-close]").onclick = () => toggle(false);
    root.querySelector("[data-home]").onclick = () => navigate("", () => toggle(false));
    root.onkeydown = e => {
      if (panel.hidden) return;
      if (e.key === "Tab") {
        const buttons = panel.querySelectorAll("button:enabled");
        const first = buttons[0], last = buttons[buttons.length-1];
        if (e.target === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
      if (e.key === "Escape") {
        e.stopPropagation();
        toggle(false);
      }
    };
    root.onpointerdown = e => {
      if (!panel.hidden && !panel.contains(e.target) && !play.contains(e.target)) toggle(false);
    };
    root.addEventListener("click", feedback, true);
  }
  function feedback(e) {
    const button = e.target.closest("button");
    if (!button) return;
    musicStart();
    if (button.matches(".ol-play")) snd("uiPlay");
    if (button.matches(".ol-relic")) snd("relicTone",{index:Array.from(button.parentNode.children).indexOf(button)});
    if (button.closest("#ol-modes") && button.id) {
      e.currentTarget.querySelector("aside").hidden = true;
      for (const el of e.currentTarget.children) el.inert = false;
      e.currentTarget.querySelector(".ol-play").setAttribute("aria-expanded","false");
    }
  }
  function bind(root, actions, choices) {
    for (const [id,action] of Object.entries(actions)) {
      const button=root.querySelector("#"+id);
      if (button) button.onclick = button.closest(".ol-header") ? () => navigate(id,action) : action;
    }
    if (document.body.dataset.hall) markSection(document.body.dataset.hall);
    const party=root.querySelector(".ol-party");
    const steps=root.querySelectorAll("[data-step]");
    function updateParty(delta) {
      const count=Math.min(6,Math.max(2,Number(party.textContent)+delta));
      choices.m(count);
      party.textContent=count;
      for (const step of steps) step.disabled=count+Number(step.dataset.step)<2 || count+Number(step.dataset.step)>6;
    }
    for (const step of steps) step.onclick=()=>updateParty(Number(step.dataset.step));
    updateParty(0);
    for (const [key,choose] of Object.entries(choices)) {
      const items=root.querySelectorAll("[data-"+key+"count]");
      for (const button of items) button.onclick=()=>{
        choose(Number(button.dataset[key+"count"]));
        for (const item of items) {
          item.classList.toggle("act",item===button);
          item.setAttribute("aria-pressed",String(item===button));
        }
      };
    }
  }
  window.DCARD_OLYMPUS = {render,bind};
})();
