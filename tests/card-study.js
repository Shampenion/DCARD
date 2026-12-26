// Preview only. Mounted by the offline browser harness, never by the match renderer.
(function(){
  "use strict";
  const glyphs={
    dmg:"M2 2L7 3L17 13L20 10L22 12L18 16L22 20L20 22L16 18L12 22L10 20L13 17L3 7Z",
    heal:"M12 22L3 13C-4 4 7 -2 12 5C17 -2 28 4 21 13Z",
    spec:"M12 0L15 8L23 12L15 15L12 24L9 15L1 12L9 8Z",
    reflect:"M2 8L9 1V6H21V10H9V15ZM22 16L15 23V18H3V14H15V9Z",
    fire:"M11 1Q15 10 6 11L5 6Q-4 21 12 23Q28 20 18 7L16 12Q18 5 11 1Z",
    poison:"M7 16C-3 14 0 1 12 1S27 14 17 16V21H7ZM4 10A3 3 0 1 0 10 10A3 3 0 1 0 4 10M14 10A3 3 0 1 0 20 10A3 3 0 1 0 14 10",
    snow:"M10 0H14V9L21 5L23 9L16 12L23 16L21 19L14 15V24H10V15L3 19L1 16L8 12L1 9L3 5L10 9Z",
    cleanse:"M8 2L10 9L17 11L10 14L8 21L6 14L0 11L6 9ZM19 0L20 4L24 5L20 6L19 10L18 6L14 5L18 4Z",
    delay:"M4 1H20V4L15 12L20 20V23H4V20L9 12L4 4ZM7 4L12 11L17 4ZM7 20H17L12 14Z"
  };
  const icon=key=>`<svg class="da-glyph da-${key}" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="${glyphs[key]}"/></svg>`;
  function effect(entry){
    const label=document.createElement("template");
    label.innerHTML=entry.labelHtml;
    const raw=label.content.textContent;
    const parts=raw.match(/(?:[+−×]?\d+(?:\.\d+)?%?)(?:×\d+)?/g) || [];
    const value=(tone,text,symbol)=>`<b class="da-${tone}">${symbol?icon(symbol):""}${text}</b>`;
    const [primary,secondary]=parts;
    switch(entry.t){
      case "Δ":return value("heal",primary)+value("dmg",secondary,"delay");
      case "v":return value("dmg",primary)+value("heal",secondary,"heal");
      case "P":return value("dmg",primary)+value("poison","−"+secondary.replace("+",""),"poison");
      case "a":return value("dmg",primary)+value("fire","−"+secondary.replace("+",""),"fire");
      case "ψ":case "n":return value("heal",primary)+icon("cleanse");
      case "m":return value("spec",primary,"reflect");
      case "i":return value("snow",primary,"reflect")+icon("snow");
      default:return value(entry.cat,primary);
    }
  }

  function face(entry){
    const cost=DCARD_RANKED.getCardCost(entry);
    const id=DCARD_ARTIFACTS.keys.indexOf(entry.key);
    const type=entry.sp?"special":"tier"+entry.r;
    return `<div class="da-face da-${type}" data-key="${entry.key}" aria-label="${entry.name} · ${cost} б.">
      <div class="da-stamp">${icon(entry.cat)}<div class="da-cost" title="Бюджет сили · ${cost}">${"<i></i>".repeat(cost)}</div></div>
      <svg class="da-object" viewBox="0 0 100 100" aria-hidden="true"><use href="#da-art-${id}" width="100" height="100"/></svg>
      <div class="da-effect">${effect(entry)}</div>
      <div class="da-name">${entry.name}</div>
    </div>`;
  }

  function show(mode,check){
    const catalog=DCARD_RANKED.buildCatalog();
    const entries=DCARD_ARTIFACTS.keys.map(key=>catalog.find(entry=>entry.key===key));
    check(entries.every(Boolean),"missing catalog key "+DCARD_ARTIFACTS.keys.filter((key,i)=>!entries[i]));
    check(catalog.every(c=>c.labelHtml&&c.cost===DCARD_RANKED.getCardCost(c)&&c.plainDesc),"catalog metadata");
    for(const category of ["dmg","heal"]){
      check(new Set(entries.filter(c=>c.cat===category).map(c=>c.r)).size===5,"all rarities "+category);
    }
    document.body.dataset.study=mode;
    DCARD_ARTIFACTS.install();
    if(mode==="sheet"){
      const sheet=document.createElement("main");
      sheet.className="da-sheet";
      sheet.innerHTML=entries.map(face).join("");
      document.body.append(sheet);
    }else if(mode==="collection"){
      document.getElementById("card-codex").click();
      const grid=document.getElementById("cx-grid");
      const buttons=entries.map(entry=>{
        const row=grid.querySelector('[data-entry="'+CODEX_ENTRIES.findIndex(c=>c.t===entry.t&&c.r===entry.r)+'"]');
        row.innerHTML=face(entry);
        return row;
      });
      grid.replaceChildren(...buttons);
      document.getElementById("cx-count").textContent=entries.length+" карт";
      buttons[10].click();
      document.querySelector("#cx-folio .cx-collapse")?.click();
      document.getElementById("cx-folio").classList.remove("cx-expanded");
      check(!!document.querySelector("#cx-folio .cx-meta"),"inspect");
    }else if(mode==="workshop"){
      // Only the isolated Edge profile receives this in-memory draft.
      const draft=[0,1,2,4,13,0,5,6,7,10].map(i=>entries[i]);
      check(DCARD_RANKED.validateDeck(draft).valid,"sample deck");
      PROFILE.rankedDeck=draft;
      PROFILE.rankedDeckUpdatedAt=Date.now();
      document.getElementById("btn-ranked-deck").click();
      if(innerWidth<=800)document.getElementById("db-browse").click();
      const grid=document.getElementById("db-catalog");
      const buttons=entries.map(entry=>{
        const tile=grid.querySelector('[data-key="'+entry.key+'"]').cloneNode(false);
        tile.innerHTML=face(entry);
        return tile;
      });
      grid.replaceChildren(...buttons);
      document.querySelectorAll("#db-tray .is-filled").forEach(slot=>{
        slot.innerHTML=face(entries.find(c=>c.key===slot.dataset.key));
      });
    }else if(mode==="home"){
      document.querySelectorAll(".ol-fan .ol-relic").forEach((button,i)=>{
        const entry=entries[[0,7,10,1,3][i]];
        button.innerHTML=face(entry);
        button.setAttribute("aria-label",entry.name);
      });
      document.querySelector(".ol-caption").textContent=entries[10].name;
    }
    for(const el of document.querySelectorAll(".da-face")){
      const card=catalog.find(c=>c.key===el.dataset.key);
      check(el.querySelectorAll(".da-cost i").length===card.cost,"budget "+card.name);
      check(!el.textContent.includes("undefined"),"effect "+card.name);
      for(const part of el.querySelectorAll(".da-name,.da-effect")){
        check(part.scrollWidth<=part.clientWidth+1 && part.scrollHeight<=part.clientHeight+1,"overflow "+card.name+" "+part.className);
      }
    }
  }
  window.DCARD_STUDY={show,face};
})();
