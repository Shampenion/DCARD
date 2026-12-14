(function () {
  "use strict";
  const crest = '<svg class="ui-svg" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 0l7 12-5-2v15l9-5 2-11 6 15-4-1-13 8v9l-2 7-2-7v-9L9 23l-4 1 6-15 2 11 9 5V10l-5 2z"/></svg>';
  const cog = '<svg class="ui-svg" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="16" cy="16" r="10" stroke-width="4"/><circle cx="16" cy="16" r="4" stroke-width="2"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4" stroke-width="5"/></g></svg>';
  const leaf = '<svg class="ui-svg" viewBox="0 0 40 50" aria-hidden="true"><path fill="currentColor" d="M37 48Q5 37 9 8q-1 28 28 40M10 18Q3 11 12 1l-2 17M13 27Q2 26 1 15q10 5 12 12M17 34Q13 23 24 16q1 11-7 18M25 41Q11 44 6 32q11 1 19 9M26 41q-5-9 5-15 1 9-5 15"/></svg>';
  const seal = '<span class="ol-seal" aria-hidden="true">'+leaf+crest+leaf+'</span>';
  function choices(key, values, selected) {
    return '<span class="ol-count">'+values.map(n => '<button aria-label="'+n+' гравці" data-'+key+'count="'+n+'" class="'+(n===selected?'act':'')+'">'+n+'</button>').join("")+'</span>';
  }
  function render(root, state) {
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
      <div class="ol-fan" aria-label="Артефакти">
        ${["Γ","1","Ω","i","t"].map((t,i) => {
          const r = [2,0,4,1,3][i];
          const art = iconFor({t,r});
          return `<button class="ol-relic" style="--step:${i-2};--gem:${R[r].c};--order:${3-Math.abs(i-2)}" aria-label="${NAMES[t]}" aria-pressed="${i===2}">
            <span>${window.uniquifySvgIds ? window.uniquifySvgIds(art) : art}</span>
          </button>`;
        }).join("")}
      </div>
      <div class="ol-caption" aria-live="polite">${NAMES["Ω"]}</div>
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
          <span><strong></strong>${UI_IC.trophy} ${trophies}</span>
        </button>
        <button id="btn-open-glory">Дорога Олімпу${rewards ? ' · '+rewards : ''}
          <span class="ol-track"><i style="width:${progress}%"></i></span>
        </button>
      </section>
      <div class="ol-dust" aria-hidden="true">${Array.from({length:19},(_,i)=>'<i style="left:'+((37*i)%100)+'%;animation-delay:-'+i*1.37+'s"></i>').join("")}</div>
      <footer class="ol-foot">
        <div><button id="card-leaderboard">${UI_IC.trophy} Зала слави</button>
        <button id="ol-ratings">${UI_IC.crown} Рейтинг</button></div>
        <button class="ol-play" ${resume?'id="btn-resume"':'aria-controls="ol-modes" aria-expanded="false"'}>${leaf}${resume?'Продовжити':'До бою'}${leaf}</button>
      </footer>
      <aside id="ol-modes" hidden aria-label="Вибір режиму">
        <div class="ol-heading">Обери режим<button aria-label="Закрити" data-close>×</button></div>
        <small>Проти ботів · кількість гравців</small>
        <div><button id="btn-quick-fight">${UI_IC.swords} Швидкий бій</button>${choices('p',[2,3,4],players)}</div>
        <div><button id="btn-tour-start">${UI_IC.crown} Турнір</button>${choices('t',[3,4],tour)}</div>
        <div><button id="btn-moirai-open">${UI_IC.thread || crest} Вибір Мойр</button>${choices('m',[2,3],draft)}</div>
        <small>Інші режими</small>
        <div><button id="btn-online-open">${UI_IC.globe} Онлайн-лобі</button></div>
        <div><button id="btn-ranked-play">${crest} Рейтинговий бій</button></div>
      </aside>`;
    root.querySelector("strong").textContent = name;
    const fan = root.querySelector(".ol-fan");
    fan.onclick = e => {
      const relic = e.target.closest(".ol-relic");
      if (!relic) return;
      for (const el of fan.children) el.setAttribute("aria-pressed", String(el === relic));
      root.querySelector(".ol-caption").textContent = relic.getAttribute("aria-label");
    };
    if (result) {
      const status = document.createElement("output");
      status.textContent = result.replace(/<[^>]*>/g,"").trim();
      root.append(status);
    }
    const play = root.querySelector(".ol-play"), panel = root.querySelector("aside");
    function toggle(open) {
      panel.hidden = !open;
      fan.inert = open;
      play.setAttribute("aria-expanded", String(open));
      (open ? panel.querySelector("#btn-quick-fight") : play).focus();
    }
    if (!resume) play.onclick = () => toggle(panel.hidden);
    root.querySelector("[data-close]").onclick = () => toggle(false);
    root.querySelector("[data-home]").onclick = () => toggle(false);
    root.onkeydown = e => {
      if (e.key === "Escape" && !panel.hidden) {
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
    snd(button.matches(".ol-play") ? "bell" : "throw");
    if (button.closest("#ol-modes") && button.id) {
      e.currentTarget.querySelector("aside").hidden = true;
      e.currentTarget.querySelector(".ol-fan").inert = false;
      e.currentTarget.querySelector(".ol-play").setAttribute("aria-expanded","false");
    }
  }
  window.DCARD_OLYMPUS = {render};
})();
