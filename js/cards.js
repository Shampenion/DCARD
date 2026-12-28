(function(){
  "use strict";
  const glyphs={
    dmg:"M2 2L7 3L17 13L20 10L22 12L18 16L22 20L20 22L16 18L12 22L10 20L13 17L3 7Z",
    heal:"M12 22L3 13C-4 4 7 -2 12 5C17 -2 28 4 21 13Z",
    spec:"M12 0C14.3 8.5 15.5 9.7 24 12C15.5 14.3 14.3 15.5 12 24C9.7 15.5 8.5 14.3 0 12C8.5 9.7 9.7 8.5 12 0Z",
    shield:"M12 1L22 5V11Q22 18 12 23Q2 18 2 11V5ZM12 5V19Q19 15 19 8Z",
    blood:"M12 0Q-6 22 12 23Q30 22 12 0Z",
    regen:"M2 12A10 10 0 1 0 6 4L3 1V10H12L9 7A6 6 0 1 1 6 12Z",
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
    const icons=label.content.querySelectorAll("svg");
    icons.forEach(node=>node.replaceWith(" "));
    const raw=label.content.textContent;
    const parts=raw.match(/(?:[+−×]?\d+(?:\.\d+)?%?)(?:×\d+)?/g) || [];
    const value=(tone,text,symbol)=>`<b class="da-${tone}">${symbol?icon(symbol):""}${text}</b>`;
    const [primary,secondary]=parts;
    switch(entry.t){
      case "г":case "и":case "е":case "T":case "п":
        return value("heal",primary)+value("shield",raw.slice(primary.length).trim(),"shield");
      case "Ц":return value("dmg",primary)+value("blood","−"+secondary.replace("+",""),"blood");
      case "8":return value("heal",primary)+value("regen",secondary,"regen")+value("dmg",parts[2],"dmg");
      case "Ω":case "χ":case "B":case "r":
        return value("heal",primary)+value("regen",secondary.replace("+",""),"regen");
      case "ц":case "K":return value("heal",primary)+value("dmg",secondary,"dmg");
      case "Δ":return value("heal",primary)+value("dmg",secondary,"delay");
      case "0":case "v":return value("dmg",primary)+value("heal",secondary,"heal");
      case "μ":case "P":return value("dmg",primary)+value("poison","−"+secondary.replace("+",""),"poison");
      case "G":case "a":return value("dmg",primary)+value("fire","−"+secondary.replace("+",""),"fire");
      case "ψ":case "n":return value("heal",primary)+icon("cleanse");
      case "m":return value("spec",primary,"reflect");
      case "i":return value("snow",primary,"reflect")+icon("snow");
      default:{
        const count=raw.trim().length+2*icons.length;
        const size=Math.max(8,Math.min(18,Math.floor(135/(count+1))));
        return '<b class="da-'+entry.cat+'" style="font-size:'+size+'cqi">'+entry.labelHtml+'</b>';
      }
    }
  }

  const faces=new WeakMap();
  function categoryIcon(card,hexed){
    return icon(hexed ? "dmg" : DCARD_RANKED.getCardCategory(card));
  }
  function liveEffect(card,labelHtml,hexed){
    const cat=hexed?"dmg":DCARD_RANKED.getCardCategory(card);
    return effect({t:hexed?"d":card.t,cat,labelHtml});
  }
  function face(card,live){
    const entry=card.labelHtml ? card : DCARD_RANKED.getCatalogEntry(card) || {
      ...card,key:card.t+":"+card.r,sp:isSp(card.t),cat:DCARD_RANKED.getCardCategory(card),
      name:cardName(card),labelHtml:String(cardLabel(card,100))
    };
    if(!live && faces.has(entry))return faces.get(entry);
    const cost=DCARD_RANKED.getCardCost(entry);
    const id=DCARD_ARTIFACTS.symbol(entry);
    const type=entry.sp?"special":"tier"+entry.r;
    const html=`<div class="da-face da-${type}" data-cost="${cost}" data-key="${entry.key}" aria-label="${entry.name} · ${cost} б.">
      <div class="da-stamp">${live?.pill || icon(entry.cat)}<div class="da-cost" title="Бюджет сили · ${cost}">${"<i></i>".repeat(cost)}</div></div>
      <svg class="da-object" data-school="${DCARD_RELICS.school(entry)||""}" data-phase="${entry.t.codePointAt(0)%11}" viewBox="0 0 100 100" aria-hidden="true"><use href="#da-art-${id}" width="100" height="100"/></svg>
      <div class="da-effect">${live ? liveEffect(card,live.label,live.hexed) : effect(entry)}</div>
      <div class="da-name" style="--name-size:${Math.min(11.1, 148/Math.max(...entry.name.split(" ").map(w=>w.length)), 207/entry.name.length)}cqi">${entry.name}</div>
    </div>`;
    if(!live)faces.set(entry,html);
    return html;
  }

  window.DCARD_CARDS={face,liveEffect,categoryIcon};
})();
