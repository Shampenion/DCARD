// Графіка арени не читає стан колод та не викликає генератор випадкових чисел.
(function(){
  "use strict";
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join("");
  const spike = (x,y,w,h) => `<path d="M${x-w} ${y}l${w} -${h} ${w} ${h}Z"/>`;
  const pillar = `<path d="M0 388V124L78 96l-14 26v266ZM0 98l92-27-8 21L0 116ZM0 390h86l12 28H0Z"/>
    <path fill="currentColor" opacity=".24" d="M57 129l7-8v257h-7zm-19 5 5-2v246h-5zm-20 7 4-1v238h-4z"/>`;
  const fire = `<path d="M99 361h66l-12 22h-42zm22 21h22l9 70h-40z"/>
    <g class="sn-flame"><path fill="currentColor" d="M115 359q-23-16 4-45l4 18q20-22 9-48 47 45 17 75Z"/>
    <path fill="#fff0b2" d="M128 359q-11-10 10-33-5 13 4 16l-4 17Z"/></g>`;
  const rim = `<path d="M0 407l60-11 87 34 19 15 51 9 43 46H0Z"/>`;
  const tree = `<path d="M0 0h125L74 41 52 104l74-20 64-47-27 44-53 26-69 32-7 86 49 135 82 69-76-22 3 45H0Z"/>
    <path fill="none" stroke="currentColor" opacity=".35" stroke-width="4" d="M68 40L32 132l-5 105 43 115-57-40m30-189 62-23"/>`;
  const distant = `<path opacity=".36" d="M0 325l75-80 61 77 35-35 30 13 70-78 44 66 85 68v144H0Z"/>`;
  const temple = `<path d="M34 345h201v17H34zm6-116 94-50 96 50v9H40Z"/>`+
    repeat(6,i=>`<path d="M${52+i*30} 242h16v102H${52+i*30}z"/>`);
  const shard = `<path d="M35 436L19 178l27-69 32 121 26 75 61-73 22 58-62 154Z"/>
    <path fill="currentColor" opacity=".32" d="M46 110l6 154 38 131-10-160zm119 124-44 153 65-96Z"/>
    <path stroke="currentColor" fill="none" d="M44 114l57 202 64-81 20 56"/>`;
  const pines = repeat(8,i=>`<path transform="translate(${i*39} ${152+i*24}) scale(${1-i*.085})" d="M0 0 18 55 10 52 35 98 18 91 49 143 28 131 59 193 26 184 31 345-32 345-24 179-53 197-27 133-43 140-14 92-31 102-9 51-16 58Z"/>`);
  const scenes = {
    classic:["#f0b358",distant+pillar+fire+rim],
    permafrost:["#92e3ff",distant+shard+spike(31,479,48,201)+rim],
    forest:["#89cc87",'<g opacity=".56">'+pines+'</g>'+tree+rim+
      repeat(9,i=>`<ellipse cx="${38+i*17}" cy="${124-i*9}" rx="10" ry="32" transform="rotate(30 ${38+i*17} ${124-i*9})"/>`)],
    swamp:["#b4df65",tree+rim+repeat(4,i=>`<g transform="translate(${75+i*37} ${390+i*15}) scale(${1-i*.15})"><path fill="currentColor" d="M-25 0q12-37 48-9L31 0Z"/><path d="M-3 1h10l7 54h-21Z"/></g>`)],
    colosseum:["#ed7e58",repeat(4,i=>`<path fill-rule="evenodd" d="M${i*72} 192h74v194H${i*72}zm12 150h48v-75a24 24 0 0 0-48 0Z"/>`)+
      '<path fill="#8e2724" d="M40 0h69v218l-35-28-34 28Z"/><path fill="currentColor" d="M69 1h10v157l-5 12-5-12Z"/>'+rim],
    mirror:["#abcfff",repeat(3,i=>`<g transform="translate(${35+i*81} 245) rotate(${-22+i*8}) scale(${1-i*.16})"><path stroke="currentColor" d="M0-182 47-111 24 98 0 145-29 79-42-120Z"/><path fill="currentColor" opacity=".3" d="M-34-63l69-43-3 29-60 44zm7 45 56-37-2 9-54 39Z"/></g>`)+rim],
    forge:["#ff913b",distant+repeat(8,i=>`<rect x="54" y="${i*31-10}" width="${i%2?10:28}" height="42" rx="8" fill="none" stroke="#080912" stroke-width="9"/>`)+
      '<path d="M0 209l62 28 58-31-8 88-41 27-11 88L0 431Z"/><path fill="currentColor" d="M0 322l42-5 40 54 48-2 30 72-41-58-47 9-44-57Z"/>'+fire+rim],
    eclipse:["#e1a7ff",distant+'<circle cx="162" cy="153" r="61" stroke="currentColor" stroke-width="4"/><circle cx="162" cy="153" r="77" stroke="currentColor" fill="none" stroke-dasharray="2 11" stroke-width="10"/>'+pillar+rim],
    pantheon:["#ffe5a0",temple+rim+'<path fill="currentColor" opacity=".32" d="M0 388q40-125 120-47 101-14 110 39l105 12L0 410Z"/>'],
    astral:["#91c9ff",'<path fill="none" stroke="currentColor" d="M20 253l63-116 63 150 62-85 40 74"/>'+
      [[20,253],[83,137],[146,287],[208,202],[248,276]].map(([x,y])=>`<path transform="translate(${x} ${y})" fill="currentColor" d="M0-15 4-4 13 0 4 4 0 15-4 4-13 0-4-4Z"/>`).join("")+rim]
  };
  // Скелі, місячне світло й нічне місто на різних планах.
  function horizon(id,right){
    const night=id==="astral" || id==="eclipse" || id==="mirror";
    const cities=["classic","colosseum","pantheon","forge"].includes(id);
    const woods=id==="swamp" || id==="forest";
    const seed=right?29:7;
    const sky=repeat(night?72:27,i=>{
      const v=(i*i*17+seed*37*i+seed)%361;
      return '<circle cx="'+v+'" cy="'+(54+(i*73+seed*13)%242)+'" r="'+(.47+(i%3)*.48)+'" fill="currentColor" opacity="'+(.18+(i%6)*.095)+'"/>';
    });
    const hills=repeat(3,j=>{
      const d=repeat(19,i=>"L"+i*22+" "+(228+j*54+Math.sin(i*.48+seed+j)*25+(i*seed*13+j*27)%41));
      return '<path opacity="'+(.2+j*.22)+'" d="M0 500'+d+'V500Z"/>';
    });
    const town=repeat(22,i=>{
      const x=i*16, y=302+Math.cos(i*.38+seed)*23+(i*19+seed)%38;
      return `<g transform="translate(${x} ${y})"><path d="M-4 32V3L9-6 20 2V39Z"/><path d="M-5 3L9-7 21 3H-5" fill="currentColor" opacity=".18"/>
         <path fill="currentColor" opacity="${.25+i%5*.14}" d="M2 7h2v4H2zm9 0h2v4h-2zm-4 8h2v4H7z"/></g>`;
    });
    const depth=woods?'<g opacity=".46" transform="translate(120 73) scale(.69)">'+pines+'</g>':cities?town:"";
    const mist=repeat(5,i=>`<path d="M0 ${126+i*37}l${150+i*23} -10 -42 5 71 -3 -83 11Z" fill="currentColor" opacity=".055"/>`);
    return sky+mist+hills+depth;
  }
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
      const shapes=right&&id==="eclipse"?distant+temple+rim:art;
      const pose=right?"translate(-14 80) scale(.81)":"translate(0 20) scale(.9)";
      return `<svg class="ui-svg" viewBox="0 0 360 500" preserveAspectRatio="none" aria-hidden="true">
        <g fill="#0b1120">${horizon(id,right)}</g>
        <g fill="#040813" transform="${pose}">${shapes}</g></svg>`;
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
  function seatReadout(name) {
    return `<div class="sn-legend">
      <b>${name}</b><div class="sn-stat"><strong></strong><span></span></div>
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
