// Графіка арени не читає стан колод та не викликає генератор випадкових чисел.
(function(){
  "use strict";
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join("");
  // Передні декоративні куліси сцен — додають 2.5D-глибину по краях столу, не перекриваючи панораму #arena-bg.
  const scenes = {
    classic: ["#f0b358", `<g opacity=".82">
      <path d="M0 490V78l52-18v430ZM0 56l72-20-6 18L0 74Z" fill="#07121b"/>
      <path d="M49 62v420" stroke="currentColor" stroke-width="2.2" opacity=".68"/>
      <path d="M22 76v400 M36 70v406" stroke="currentColor" stroke-width="1" opacity=".24"/>
      <path d="M62 436h44l-8 16H70zm14 16h16l5 48H71z" fill="#0a1620"/>
      <g class="sn-flame"><path fill="currentColor" d="M72 434q-15-14 3-36l4 13q13-16 6-34 31 32 10 57Z"/>
      <path fill="#fff4c4" d="M81 434q-7-8 7-24-3 9 3 11l-3 13Z"/></g></g>`],
    permafrost: ["#7dd3fc", `<g opacity=".84">
      <polygon points="0,500 0,132 48,54 96,178 124,380 86,500" fill="#06192c"/>
      <polygon points="48,54 96,178 66,470 42,216" fill="currentColor" opacity=".28"/>
      <polyline points="48,54 96,178 124,380" fill="none" stroke="#e0f2fe" stroke-width="1.8" opacity=".66"/>
      <polygon points="88,500 108,320 144,244 168,358 148,500" fill="#0a2742"/>
      <polygon points="144,244 168,358 136,480" fill="currentColor" opacity=".24"/></g>`],
    forest: ["#5eead4", `<g opacity=".84">
      <path d="M0 0h160Q96 58 46 86L0 124Z" fill="#031213"/>
      <path d="M0 500V128q32 24 46 112t38 260Z" fill="#031415"/>
      <path d="M64 46q-8 66 8 132 M114 28q10 58-6 112" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".52"/>
      <circle cx="72" cy="178" r="3.4" fill="currentColor" opacity=".82"/>
      <circle cx="108" cy="140" r="2.8" fill="currentColor" opacity=".76"/>
      <path d="M12 500q20-84 52-136M28 500q30-62 72-96" fill="none" stroke="currentColor" stroke-width="2" opacity=".36"/></g>`],
    swamp: ["#a3e635", `<g opacity=".86">
      <path d="M0 500V110l44 58-16 54 58 40-36 32 14 206Z" fill="#031109"/>
      <path d="M0 110l44 58-16 54 58 40" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".46"/>
      <g transform="translate(88 430)"><path d="M-28 0q12-34 54-10l6 10Z" fill="#134224" stroke="currentColor" stroke-width="1.4"/>
      <ellipse cx="2" cy="0" rx="22" ry="4" fill="currentColor" opacity=".58"/>
      <path d="M-4 2h10l6 68H-10Z" fill="#071e11"/></g>
      <g transform="translate(142 464) scale(.66)"><path d="M-24 0q12-32 48-8l6 8Z" fill="#134224" stroke="currentColor" stroke-width="1.4"/>
      <path d="M-4 2h8l5 52H-9Z" fill="#071e11"/></g></g>`],
    colosseum: ["#fb7185", `<g opacity=".86">
      <path d="M0 500V92h64v408Z" fill="#140307"/>
      <path d="M62 92v408" stroke="#fb923c" stroke-width="2.2" opacity=".62"/>
      <path d="M68 0h58v176l-29-24-29 24Z" fill="#7f1d1d" stroke="#fbbf24" stroke-width="1.4" opacity=".88"/>
      <path d="M97 22l6 22-6 78-6-78Z" fill="#fde047" opacity=".78"/>
      <g class="sn-flame" transform="translate(10 66)"><path fill="#f97316" d="M68 370q-14-14 3-34l4 12q12-16 5-32 28 28 9 54Z"/>
      <path fill="#fef08a" d="M77 370q-6-8 6-22-2 8 3 10l-3 12Z"/></g></g>`],
    mirror: ["#cbd5e1", `<g opacity=".84">
      <g transform="translate(46 250) rotate(-14)">
        <polygon points="0,-168 42,-88 24,110 0,158 -30,86 -38,-96" fill="#0b1533" stroke="currentColor" stroke-width="1.8"/>
        <polygon points="0,-168 42,-88 0,-18" fill="#ffffff" opacity=".28"/>
        <path d="M-26-48l56-34-4 24-50 36Z" fill="#93c5fd" opacity=".26"/>
      </g>
      <g transform="translate(122 362) rotate(12) scale(.56)">
        <polygon points="0,-120 34,-40 16,96 0,126 -24,78 -28,-48" fill="#0f1c42" stroke="#93c5fd" stroke-width="1.6"/>
        <polygon points="0,-120 34,-40 0,0" fill="#ffffff" opacity=".32"/>
      </g></g>`],
    forge: ["#fb923c", `<g opacity=".88">
      <path d="M0 500V148l56 26 42-22-14 114-26 24 14 210Z" fill="#120402"/>
      <path d="M12 296l34 22-16 56 32 42-18 58" fill="none" stroke="currentColor" stroke-width="3" opacity=".82"/>
      <path d="M14 298l32 20-16 56 32 42" fill="none" stroke="#fef08a" stroke-width="1.2" opacity=".9"/>
      ${repeat(7, i => `<rect x="86" y="${i * 34 - 8}" width="${i % 2 ? 9 : 22}" height="38" rx="6" fill="none" stroke="#180603" stroke-width="6"/>
        <rect x="86" y="${i * 34 - 8}" width="${i % 2 ? 9 : 22}" height="38" rx="6" fill="none" stroke="currentColor" stroke-opacity=".54" stroke-width="1.3"/>`)}
    </g>`],
    eclipse: ["#fde047", `<g opacity=".84">
      <path d="M0 500V72l52-14v442Z" fill="#0d0818"/>
      <path d="M50 62v438" stroke="currentColor" stroke-width="2.2" opacity=".68"/>
      <circle cx="118" cy="142" r="44" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".52"/>
      <circle cx="118" cy="142" r="58" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 10" opacity=".46"/>
      <path d="M118 82v120 M58 142h120" stroke="currentColor" stroke-width="1" opacity=".28"/></g>`],
    pantheon: ["#fde68a", `<g opacity=".86">
      <path d="M0 500V68l56-16v448Z" fill="#2c1806"/>
      <path d="M54 56v444" stroke="currentColor" stroke-width="2.4" opacity=".76"/>
      <path d="M20 72v412 M36 66v418" stroke="#fffbeb" stroke-width="1.2" opacity=".28"/>
      <path d="M0 440q46-72 114-26 56-10 74 34l38 14V500H0Z" fill="currentColor" opacity=".26"/></g>`],
    astral: ["#c084fc", `<g opacity=".86">
      <path fill="none" stroke="currentColor" stroke-width="1.4" opacity=".56" d="M24 238l54-106 44 138 48-76"/>
      ${[[24, 238], [78, 132], [122, 270], [170, 194]].map(([x, y]) => `<path transform="translate(${x} ${y})" fill="currentColor" d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z"/>`).join("")}
      <polygon points="0,420 56,374 88,414 48,468 0,486" fill="#0d0826" stroke="currentColor" stroke-opacity=".48" stroke-width="1.4"/></g>`]
  };
  function drawArena(id) {
    const scene=document.getElementById("sn-scene");
    if (!scene) return;
    if (!id) {
      scene.replaceChildren();
      delete scene.dataset.scene;
      document.getElementById("stage").style.removeProperty("--sn-tint");
      return;
    }
    const [color, art]=scenes[id] || scenes.classic;
    scene.dataset.scene=id;
    document.getElementById("stage").style.setProperty("--sn-tint",color);
    const wing=right=>{
      const pose=right?"translate(-6 14) scale(.94)":"translate(0 0)";
      return `<svg class="ui-svg" viewBox="0 0 260 500" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
        <g transform="${pose}">${art}</g></svg>`;
    };
    scene.innerHTML=wing(false)+wing(true);
    const seal=document.getElementById("sn-seal");
    if(!seal.firstChild) seal.innerHTML=`<svg class="ui-svg" viewBox="-200 -200 400 400" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="188" stroke-width="16" stroke="#080c18" opacity=".84"/><circle r="179"/><circle r="197"/>
      ${repeat(40,i=>`<path transform="rotate(${i*9})" d="M-14-183v-10h22v7H-4v-3M12-193v10"/>`)}
      <path d="M0-90 16-16 90 0 16 16 0 90-16 16-90 0-16-16Z" stroke-width="2" opacity=".44"/>
      <circle r="52" opacity=".33"/></svg>`;
  }
  function face(c,sp,content) {
    const {name,icon,value,effect,badge,chrome}=content;
    const color = sp ? "#ebb94e" : R[c.r].c;
    const art=window.uniquifySvgIds ? window.uniquifySvgIds(icon+badge) : icon+badge;
    const count=sp?1:c.r+1;
    return `<div class="sn-face" style="--ore:${color}">
      <div class="sn-image">${art}</div>
      <div class="sn-rank" title="${sp?"Особлива":R[c.r].n}" aria-label="${sp?"Особлива":R[c.r].n}">${repeat(count,()=>"<i></i>")}</div>
      <div class="sn-power"><span class="sn-value">${value}</span></div>
      <div class="sn-name" data-long="${name.split(" ").some(w=>w.length>10)}">${name}</div>
      <div class="sn-effect">${effect}</div>
    </div>${chrome}`;
  }
  function seatReadout(name, hp) {
    // У широкій дуелі лічильник винесено з медальйона на бічну панель.
    const decor = hp.decorSvg ? window.uniquifySvgIds(hp.decorSvg) : "";
    return `<div class="sn-legend">
      <b>${name}</b><div class="sn-stat">
        <div class="sn-hp ${hp.shapeClass} ${hp.animClass}" style="${hp.styleAttr}">${decor}<strong></strong></div>
        <span></span>
      </div>
      <div class="sn-track"></div>
    </div>`;
  }
  function updateSeat(el,h,max,cards,shield) {
    const panel=el.querySelector(".sn-legend");
    if(!panel)return;
    const state=[h,max,cards,shield].join(":");
    if(panel.dataset.stats===state)return;
    panel.dataset.stats=state;
    panel.querySelector("strong").textContent=h+" / "+max;
    panel.querySelector("span").textContent=(shield?"Щит "+shield+" · ":"")+"Карт "+cards;
  }
  window.DCARD_SANCTUARY={drawArena,face,seatReadout,updateSeat};
})();
