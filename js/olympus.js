(function () {
  "use strict";
  const laurel = `<path d="M85 92Q14 57 58 10" stroke="#d5a050" stroke-width="2" fill="none"/>
    <path fill="#edc075" d="M52 20Q46 9 65 3Q63 13 52 20M46 32Q37 26 44 12Q50 20 46 32M43 46Q30 42 30 26Q42 32 43 46M45 60Q28 57 24 43Q39 47 45 60M53 72Q34 75 24 60Q43 62 53 72M67 84Q47 91 31 77Q49 75 67 84"/>
    <path fill="#bb853d" d="M46 34Q48 22 62 18Q59 30 46 34M44 48Q43 36 55 29Q55 41 44 48M47 60Q43 49 53 41Q56 52 47 60M55 72Q45 64 54 54Q61 64 55 72M66 81Q56 79 59 67Q68 72 66 81"/>`;
  const wreath = `<svg class="ol-laurel" viewBox="0 0 180 100" aria-hidden="true">${laurel}<g transform="translate(180 0) scale(-1 1)">${laurel}</g></svg>`;
  const stone = `<svg class="ol-stone" viewBox="0 0 200 52" preserveAspectRatio="none" aria-hidden="true">
    <path fill="none" stroke="#e9d7bb" opacity=".13" d="M20 52L39 39 45 38 81 11 99 6 106 0M72 52L88 36 103 30 125 5 137 0M103 30L122 22 133 12M140 52L155 39 173 33 200 9M4 27L29 0"/>
    <path stroke="currentColor" stroke-width="1.5" fill="none" d="M16 4H4V17H12V9H8V13M4 35V48H16V40H9V44H12M184 4H196V17H188V9H192V13M196 35V48H184V40H191V44H188"/>
    <path fill="currentColor" d="M4 21L7 26 4 31 1 26ZM196 21L199 26 196 31 193 26Z"/>
  </svg>`;
  const seal = '<svg class="ol-mark" viewBox="0 0 72 64" aria-hidden="true"><use href="#dcard-mark"/></svg>';
  const stamps = {
    gfx: ["#438aa3","M17 50Q50 8 83 50Q50 92 17 50ZM36 50A14 14 0 1 0 64 50A14 14 0 1 0 36 50ZM43 50A7 7 0 1 0 57 50A7 7 0 1 0 43 50Z"],
    audio: ["#a368ae","M21 28Q25 50 44 52V31H56V52Q75 50 79 28L72 23Q64 27 67 35L61 42V26H39V42L33 35Q36 27 28 23ZM26 46Q28 63 45 66L40 75H60L55 66Q72 63 74 46Q50 72 26 46Z"],
    prof: ["#4d987a","M35 37A15 15 0 1 0 65 37A15 15 0 1 0 35 37ZM21 73Q25 55 41 54L50 64 59 54Q75 55 79 73Z"],
    tournament: ["#db8c21","M20 34 38 47 50 23 62 47 80 34 71 64H29ZM29 68H71V74H29ZM50 44 44 53 50 60 56 53Z"],
    fate: ["#9756c6","M50 18 60 32 54 36V62L60 68 50 82 40 68 46 62V36L40 32ZM40 39C15 29 15 66 40 57V51C22 59 22 36 40 45ZM60 39C85 29 85 66 60 57V51C78 59 78 36 60 45Z"],
    home: ["#d99634","M20 42 50 23 80 42H20ZM26 46H74V50H26ZM29 53H36V68H29ZM46 53H54V68H46ZM64 53H71V68H64ZM23 71H77V76H23Z"],
    campaign: ["#389d81","M22 72V27H29V34H37V27H44V41H56V27H63V34H71V27H78V72H61V59Q50 38 39 59V72Z"],
    deck: ["#518bd9","M31 39 22 42 32 72 37 70ZM69 39 78 42 68 72 63 70ZM35 26H65V69H35ZM50 35 41 48 50 60 59 48Z"],
    market: ["#bb607f","M46 26 50 21 54 26V34H77V39H54V69H65V75H35V69H46V39H23V34H46ZM30 39 18 58Q30 78 42 58ZM30 46 36 57H24ZM70 39 58 58Q70 78 82 58ZM70 46 76 57H64Z"],
    codex: ["#9164c9","M21 30Q34 26 47 35V73Q33 64 21 68ZM53 35Q66 26 79 30V68Q67 64 53 73ZM27 38V42L41 46V42ZM73 38 59 42V46L73 42Z"],
    settings: ["#708da2","M44 22H56L58 30 65 33 73 30 80 42 73 48V54L79 60 72 70 63 67 57 71 55 79H44L42 70 36 67 27 70 20 59 27 53V47L20 41 27 30 36 33 42 30ZM38 50A12 12 0 1 0 62 50A12 12 0 1 0 38 50Z"],
    glory: ["#d58933","M17 69 41 31 48 43 56 25 83 69H65L56 46 47 60 41 50 31 69ZM39 74 50 64 61 74Z"],
    hall: ["#bd792c","M33 26H67V37Q67 55 54 60V67H65V74H35V67H46V60Q33 55 33 37ZM29 31H19Q17 53 35 53L31 47Q25 44 25 36H29ZM71 31H81Q83 53 65 53L69 47Q75 44 75 36H71Z"],
    rating: ["#8357bb","M20 34 38 47 50 23 62 47 80 34 71 64H29ZM29 68H71V74H29ZM50 44 44 53 50 60 56 53Z"],
    play: ["#d64738","M22 21 35 25 66 58 72 52 76 56 69 64 78 73 73 78 64 69 56 76 52 72 58 66 25 35ZM78 21 75 35 58 52 51 44 65 25ZM42 51 49 58 42 66 48 72 44 76 36 69 27 78 22 73 31 64 24 56 28 52 34 58Z"],
    online: ["#259aa9","M50 20A30 30 0 1 0 50 80A30 30 0 1 0 50 20ZM44 44 50 28 56 44ZM44 56H56L50 72ZM27 45Q28 34 41 28L37 45ZM73 45Q72 34 59 28L63 45ZM27 55H37L41 72Q28 66 27 55ZM73 55H63L59 72Q72 66 73 55Z"],
    ranked: ["#b24b63","M50 18 57 34 54 32V49L65 41 68 28 77 47 71 44 54 58V71L50 81 46 71V58L29 44 23 47 32 28 35 41 46 49V32L43 34Z"]
  };
  let stampSequence = 0;
  function medal(key) {
    const [color, symbol] = stamps[key];
    const id = "ol-medal-" + ++stampSequence;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="ol-coin" width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x2="30%" y2="100%">
          <stop stop-color="#fff3bc"/><stop offset=".32" stop-color="#e1aa58"/><stop offset=".58" stop-color="#926034"/><stop offset=".86" stop-color="#ffdc89"/><stop offset="1" stop-color="#9b6237"/>
        </linearGradient>
        <radialGradient id="${id}-enamel" cx="40%" cy="22%" r="83%">
          <stop stop-color="${color}"/><stop offset=".7" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="${color}" stop-opacity=".18"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill="#10131a" stroke="url(#${id})" stroke-width="3"/>
      <circle cx="50" cy="50" r="43" fill="none" stroke="#bb8a4e" stroke-width="4" stroke-dasharray="2 5.5"/>
      <circle cx="50" cy="50" r="37" fill="url(#${id}-enamel)" stroke="url(#${id})" stroke-width="2"/>
      <path d="M50 1l5 6-5 6-5-6ZM50 87l5 6-5 6-5-6ZM1 50l6-5 6 5-6 5ZM87 50l6-5 6 5-6 5Z" fill="url(#${id})"/>
      <path d="${symbol}" fill-rule="evenodd" transform="translate(0 2)" fill="#100e12" stroke="#100e12" stroke-width="2"/>
      <path d="${symbol}" fill-rule="evenodd" fill="url(#${id})" stroke="#ffeab1" stroke-width=".8"/>
      <image href="assets/olympus/diadem.webp" width="100" height="100"/>
      <path class="ol-glint" d="M5 50A45 45 0 0 1 50 5" stroke="white" stroke-width="3" fill="none" opacity="0"/>
    </svg>`;
  }
  function choices(key, values, selected) {
    const label = key === 'p' ? 'Гравців у швидкому бою' : 'Гравців у турнірі';
    return '<span class="ol-count" role="group" aria-label="'+label+'">'+values.map(n => '<button aria-label="'+n+' гравці" data-'+key+'count="'+n+'" aria-pressed="'+(n===selected)+'" class="'+(n===selected?'act':'')+'">'+n+'</button>').join("")+'</span>';
  }
  // Keep the original header and its routes. Only a section opened from home owns the bar.
  const sections = {

    "btn-ranked-deck": ["deckbuilder-ov", () => DCARD_RANKED.closeDeckBuilder(true)],
    "btn-market-open": ["market-ov", () => DCARD_MARKET.closeMarketModal()],
    "card-codex": ["codex-ov", () => document.getElementById("cx-close").click()]
  };
  function markSection(id) {
    const root = document.getElementById("bento-root");
    if (id) document.body.dataset.hall = id;
    else {
      delete document.body.dataset.hall;
      if(root?.classList.contains("ol-home")) refreshFan(root);
    }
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
    if (!document.body.dataset.hall && document.querySelector("#market-ov.open") && document.querySelector(".ol-home #btn-market-open")) {
      markSection("btn-market-open");
      return;
    }
    const id = document.body.dataset.hall;
    if (!id || document.getElementById(sections[id][0]).classList.contains("open")) return;
    markSection("");
    if (document.activeElement === document.body) document.getElementById(id)?.focus({preventScroll:true});
  });
  for (const [overlay] of Object.values(sections)) {
    watchSections.observe(document.getElementById(overlay), {attributes:true,attributeFilter:["class"]});
  }
  const portico = `
    <path d="M215 159L336 204 395 130 452 152 490 92" stroke="#c0dbff" opacity=".14" fill="none"/>
    <path d="M332 204H340M336 200V208M391 130H399M395 126V134M448 152H456M452 148V156" stroke="#c5deff" opacity=".66"/>
    <path fill="#1d3855" d="M0 350L103 290 155 327 260 245 294 277 317 274 415 367 556 409 600 490H0Z"/>
    <path fill="#09172a" d="M0 335L175 360 194 332 248 329 260 312 285 320 318 301 356 338 411 366 475 460 600 495V700H0Z"/>
    <g fill="#0c192a" transform="translate(210 0)">
      <path d="M0 259L70 232 140 259V265H0ZM5 268H135V279H5ZM0 324H140V337H0Z"/>
      <path d="M10 278V325M30 278V325M50 278V325M90 278V325M110 278V325M130 278V325" stroke="#0c192a" stroke-width="11"/>
      <path d="M1 258L70 231 141 258M0 265H140" fill="none" stroke="#7296b3"/>
    </g>
    <path fill="#09111f" d="M0 420L600 439V700H0Z"/>
    <path d="M0 490L600 552M0 524L600 578M0 598L600 630" stroke="#8eaace" opacity=".18" stroke-width="2"/>
    <defs><g id="dc-flute">
      <path fill="url(#dc-stone)" d="M-44 110H44L52 505H-52Z"/>
      <path stroke="#ffe1a7" opacity=".24" d="M-30 118L-37 499M-17 118L-21 499M0 118V499M14 118L17 499M29 118L35 499M42 118L49 499"/>
    <path fill="#15131b" stroke="#c19859" d="M-48 142H48L37 165H-37ZM-49 468H49L39 449H-39Z"/>
    <path stroke="#daa55d" fill="none" d="M-40 147H40L30 158H-30ZM-39 463H39L30 454H-30Z"/>
    <path stroke="#050915" stroke-width="8" opacity=".52" d="M-35 118L-42 499M-21 118L-25 499M-5 118V499M10 118L13 499M25 118L31 499M38 118L46 499"/>
      <path fill="url(#dc-stone)" stroke="#766044" d="M-69 60H69V84H59L47 110H-47L-59 84H-69ZM-52 505H52L64 531H72V554H-72V531H-64Z"/>
      <path d="M-60 86H60M-48 103H48M-51 121H51M-52 490H52M-56 512H56M-65 531H65" stroke="#ae8650" stroke-width="3"/>
      <path d="M-47 132H47M-52 479H52" stroke="#946d3f" stroke-width="6" stroke-dasharray="3 5"/>
    </g></defs>
    <use href="#dc-flute" transform="translate(173 90) scale(.66)" opacity=".74"/>
    <path fill="#060c18" d="M0 0H209V120L0 182Z"/>
    <path stroke="#765d3e" d="M0 161L209 107M0 155L209 101"/>
    <g transform="translate(39 -5) scale(1.12)"><use href="#dc-flute"/></g>`;
  const sanctuary = `<div class="ol-sky" aria-hidden="true">
    <svg preserveAspectRatio="none" viewBox="0 0 1200 700">
      <defs>
        <linearGradient id="dc-stone"><stop stop-color="#03060e"/><stop offset=".45" stop-color="#152031"/><stop offset=".83" stop-color="#304056"/><stop offset="1" stop-color="#8d7050"/></linearGradient>
        <g id="dc-portico">${portico}</g>
      </defs>
      <use href="#dc-portico"/><use href="#dc-portico" transform="translate(1200 0) scale(-1 1)"/>
    </svg>
  </div><div aria-hidden="true" class="ol-brazier"><i></i></div><div aria-hidden="true" class="ol-brazier right"><i></i></div>`;
  // Локальні силуети для залу випробувань. Усі координати в межах 360 × 200.
  function panorama(type) {
    const id="vista-"+(++stampSequence);
    const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
    const palace=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-78 0H78L72-7H-72ZM-70-9H70V-16H-70ZM-65-75H65V-84H-65ZM-72-87L0-116 72-87Z" fill="currentColor"/>
      <path d="M-49-91L0-110 49-91Z" fill="#231c27"/>
      ${repeat(6,k=>`<path transform="translate(${k*22-55} -15)" d="M-8 0H8L5-5 4-52 8-55V-60H-8V-55L-4-52-5-5Z" fill="currentColor"/>`)}
      <path d="M-70-86L0-115 70-86M-66-75H66M-78 0H78" stroke="#fff0bf" fill="none" stroke-width="2"/>
    </g>`;
    const wall=`<path d="M0 42Q70 109 180 108T360 42V192H0Z" fill="#381f23"/>
      ${repeat(2,k=>repeat(13,i=>`<path transform="translate(${i*28+12} ${k*39+155-(6-i)**2*1.55})" d="M-10 0V-17A10 10 0 0 1 10-17V0" fill="#100f19" stroke="#d98850"/>`))}
      <path d="M0 40Q180 172 360 40M0 80Q180 212 360 80" fill="none" stroke="#ffcd80" stroke-width="3"/>`;
    const sail=`<path d="M72 125Q182 154 273 122L241 151H99Z" fill="#091722" stroke="#f1d59b"/>
      <path d="M165 34V141M96 58L234 42" stroke="#352b22" stroke-width="4"/>
      <path d="M98 60L229 45Q256 76 228 111L98 122Q121 94 98 60" fill="#f3d8a7"/>
      <path d="M128 57Q150 81 127 119L143 117Q166 80 144 55M198 49Q220 73 199 113L214 112Q236 74 214 47" fill="#872e39"/>
      <path d="M164 35L204 30 164 20Z" fill="#ba4029"/>
      ${repeat(7,i=>`<path d="M${120+i*18} 142l-28 24" stroke="#e3cd93" stroke-width="2"/>`)}`;
    const loom=repeat(7,i=>`<ellipse cx="180" cy="93" rx="110" ry="35" transform="rotate(${i*25.7} 180 93)" fill="none" stroke="#f1d3ff" opacity=".67"/>`);
    const wreath=repeat(2,k=>`<g transform="translate(180 155) scale(${k?-1:1} 1)">
      <path fill="none" d="M-6 8Q-111-22-68-122" stroke="#f9dc91" stroke-width="3"/>
      ${repeat(8,i=>`<path transform="rotate(${i*13} 0 -81)" fill="#efc36c" d="M-16 5Q-38 7-54-11-29-12-16 5M-21 1Q-41 18-61 5-41 2-21 1"/>`)}
    </g>`);
    const scene={
      play:wall,
      tournament:palace(180,161,1.12)+palace(28,162,.72)+palace(332,162,.72),
      fate:loom+'<path d="M180 14L204 93 180 164 156 93Z" fill="#28183e" stroke="#fae1ff" stroke-width="3"/><path d="M180 41V139L194 93Z" fill="#fff6eb"/>',
      online:'<path d="M0 123H360V200H0Z" fill="#103342"/>'+repeat(12,i=>`<path d="M${i*71%320} ${128+i*5}h49" stroke="#7fcaba"/>`)+sail,
      ranked:wreath+'<path d="M143 68L162 81 180 51 198 81 217 68 207 106H153ZM156 111H204V118H156Z" fill="#ffe2a2"/>'
    }[type];
    return `<svg class="trial-view" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id="${id}" cy="64%" r="75%"><stop stop-color="#ffe4a0"/><stop offset=".46" stop-color="currentColor"/><stop offset="1" stop-color="#10101f"/></radialGradient></defs>
      <rect width="360" height="200" fill="url(#${id})"/>
      <circle cx="180" cy="93" r="55" fill="${type==='fate'||type==='ranked'?'#191328':'#ffe6ac'}" stroke="#fff4c5"/>
      <circle cx="180" cy="93" r="64" fill="none" stroke="#ffeab9" stroke-dasharray="1 6" stroke-width="5"/>
      <path d="M0 93L52 53 111 115 148 100 195 126 244 90 259 99 318 44 360 79V200H0Z" fill="#1a1425" opacity=".53"/>
      <path d="M0 86L89 135 222 156 360 98V200H0Z" fill="#111424" opacity=".76"/>
      ${scene}
      ${repeat(19,i=>`<circle cx="${(i*83+43)%355}" cy="${(i*i*14)%153+10}" r="${i%3*.5+.45}" fill="#fff5c4"/>`)}
    </svg>`;
  }

  function storyCard() {
    const ch = isChapter2BossCleared() ? 3 : isChapter1BossCleared() ? 2 : 1;
    const state = getCampaignState(ch);
    const started = ch > 1 || state.cleared.length || state.maxLvl > 1;
    const colors = [null,["#67b3ad","#e6ab60","#ae4830"],["#718dbd","#b8dcff","#354978"],["#446e67","#a2b782","#553c64"]][ch];
    return `<button id="btn-campaign-open" data-chapter="${ch}">
      <svg viewBox="0 0 310 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path fill="${colors[0]}" d="M0 0H310V120H0Z"/>
        <circle cx="139" cy="48" r="45" fill="${colors[1]}"/>
        <path fill="#234254" d="M0 84L57 29L80 64L150 83L235 19L310 62V120H0Z"/>
        <path fill="#172a32" d="M0 110L86 75H210L310 115V120H0Z"/>
        ${ch===2 ? '<path fill="#d7f5ff" d="M39 96L83 39L99 57L133 7L173 53L189 32L237 97Z"/><path fill="#48669a" d="M133 7L125 53L102 94H188L160 65L147 56Z"/><path fill="#a8deed" d="M0 98L87 88L181 101L310 90V120H0Z"/>' :
          ch===3 ? '<path fill="none" stroke="#20342d" stroke-width="16" d="M151 115Q85 30 148 26M130 114Q162 49 84 55M145 115Q212 61 177 40"/><path fill="#d48268" d="M130 21L167 22L147 37ZM95 48L66 55L88 65ZM164 33L192 39L181 53Z"/>' : `
        <path fill="${colors[2]}" stroke="#ffe5b4" stroke-width="4" d="M73 48L139 17L205 48Z"/>
        <path stroke="#f9da9d" stroke-width="9" d="M90 52V89M110 52V89M130 52V89M150 52V89M170 52V89M190 52V89M78 89H201M66 101H212"/>`}
        <path fill="#0c2428" d="M0 120V95L26 87L36 22L48 87L57 63L65 104L203 112L226 41L239 91L260 32L277 73L310 51V120Z"/>
      </svg>
      <span><strong>Шлях Арен</strong>Сюжетна кампанія${started ? " · "+getCampaignMeta(ch).title : ""}</span>
      <b>${started?"Продовжити":"Почати"}</b>
    </button>`;
  }

  function trialHall(players,tour,draft) {
    const stepper=`<span class="ol-count" role="group" aria-label="Гравців у Виборі Мойр">
      <button data-step="-1" aria-label="Менше гравців">−</button>
      <span class="ol-party" aria-live="polite">${draft}</span>
      <button data-step="1" aria-label="Більше гравців">+</button>
    </span>`;
    const trial=(type,title,description,count,picker,id,cta)=>`
      <section class="trial trial-${type}">
        ${panorama(type)}
        <header>${medal(type)}<h3>${title}</h3></header>
        <span class="trial-kind">${type==="online"?"Онлайн":"Проти ботів"} · ${count}</span>
        <p>${description}</p>
        ${type==="play"?'<label class="classic-option"><input id="classic-quick" type="checkbox"> Класична арена</label>':""}
        <div class="trial-action">${picker}<button id="${id}">${cta}</button></div>
      </section>`;
    return `<aside id="ol-modes" hidden role="dialog" aria-modal="true" aria-label="Зал випробувань">
      <div class="trial-head"><button data-close aria-label="Назад до храму">‹</button><h2>Зал випробувань</h2></div>
      <div class="trial-categories" role="group" aria-label="Суперники">
        <button data-opponents="all" aria-pressed="true">Усі режими</button>
        <button data-opponents="bots" aria-pressed="false">Проти ботів</button>
        <button data-opponents="online" aria-pressed="false">Онлайн</button>
      </div>
      <div class="trial-list">
      ${trial("play","Швидкий бій","Отримай випадкову руку й залишся останнім за столом.","2–4 гравці",choices('p',[2,3,4],players),"btn-quick-fight","Почати бій")}
      ${storyCard()}
      ${trial("tournament","Турнір","Здобудь дві перемоги в серії поєдинків.","3–4 гравці",choices('t',[3,4],tour),"btn-tour-start","Почати турнір")}
      ${trial("fate","Вибір Мойр","Обери свої карти й передай частину суперникам за шість кроків.","2–6 гравців",stepper,"btn-moirai-open","Обрати карти")}
      ${trial("online","Онлайн-лобі","Створи кімнату або приєднайся до інших гравців. Потрібен інтернет.","2–6 гравців","","btn-online-open","До кімнат")}
      ${trial("ranked","Рейтинговий бій","Бийся власною колодою за місце в рейтингу ELO.","2–4 гравці","","btn-ranked-play","Обрати формат")}
      </div>
    </aside>`;
  }


  // Use the workshop's starter when the player has no saved deck yet.
  function refreshFan(root) {
    const ranked = window.DCARD_RANKED;
    if (!ranked) return;
    const cards = ranked.previewDeckCards().sort((a,b)=>Number(b.sp)-Number(a.sp)||b.r-a.r);
    const distinct = cards.filter((c,i)=>cards.findIndex(x=>x.t===c.t)===i);
    const pool = distinct.concat(cards.filter(c=>!distinct.includes(c)));
    const lineup = [3,1,0,2,4].map(i=>pool[i]);
    const fan = root.querySelector(".ol-fan");
    if (!fan || lineup.some(c=>!c || !R[c.r])) return;
    const key = JSON.stringify(lineup);
    if (fan.dataset.deck===key) return;
    fan.dataset.deck=key;
    fan.replaceChildren(...lineup.map((card,i)=>{
      const button=document.createElement("button");
      button.className="ol-relic";
      button.dataset.rank=card.r;
      button.style.cssText="--step:"+(i-2)+";--gem:"+R[card.r].c+";--order:"+(3-Math.abs(i-2));
      button.setAttribute("aria-label",cardName(card));
      button.setAttribute("aria-pressed",String(i===2));
      button.innerHTML=DCARD_CARDS.face(card);
      return button;
    }));
    root.querySelector(".ol-caption").textContent=cardName(lineup[2]);
  }
  function render(root, state) {
    const {avatar, name, trophies, progress, rewards, resume, result, players, tour, draft, frame} = state;
    root.className = "ol-home";
    root.innerHTML = `
      ${sanctuary}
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
          <circle cx="200" cy="200" r="164" stroke-width="7" stroke-dasharray="1 8" opacity=".53"/>
        </svg>
      </div>
      <div class="ol-fan" aria-label="Карти рейтингової колоди"></div>
      <div class="ol-deck">
        <button class="ol-caption" aria-live="polite" title="Відкрити в Кодексі"></button>
        <button class="ol-edit" title="Редагувати рейтингову колоду">Моя колода <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13L14 2l4 4L7 17l-5 1zM12 4l4 4"/></svg></button>
      </div>
      <header class="ol-header">
        <div class="ol-brand">${seal}DCARD</div>
        <nav aria-label="Розділи">
          <button aria-current="page" data-home>${stone}${medal("home")}Головна</button>

          <button id="btn-ranked-deck">${stone}${medal("deck")}Колода</button>
          <button id="btn-market-open">${stone}${medal("market")}Ринок</button>
          <button id="card-codex">${stone}${medal("codex")}Кодекс</button>
        </nav>
        <button id="card-settings" aria-label="Налаштування">${medal("settings")}</button>
      </header>
      <section class="ol-player">
        <button id="btn-open-profile" aria-label="Профіль гравця">
          <span class="ol-face">${avatar}<i>${frame}</i></span>
          <span><strong></strong>${UI_IC.trophy} ${trophies}</span><i class="ol-go" aria-hidden="true"></i>
        </button>
        <button id="btn-open-glory">${medal("glory")}<span>Дорога Олімпу <b>${trophies}/${state.goal}</b>${rewards ? ' · '+rewards : ''}</span>
          <span class="ol-track"><i style="width:${progress}%"></i></span>
        </button>
      </section>
      <div class="ol-dust" aria-hidden="true">${Array.from({length:19},(_,i)=>'<i style="left:'+((37*i)%100)+'%;animation-delay:-'+i*1.37+'s"></i>').join("")}</div>
      <footer class="ol-foot">
        <div><button id="card-leaderboard">${medal("hall")} Зала слави</button>
        <button id="ol-ratings">${medal("rating")} Рейтинг</button></div>
        <button class="ol-play" ${resume?'id="btn-resume"':'aria-controls="ol-modes" aria-expanded="false"'}>${wreath}${medal("play")}<span>${resume?'Продовжити':'До бою'}</span></button>
      </footer>
      ${trialHall(players,tour,draft)}`;
    root.querySelector("strong").textContent = name;
    const plate=root.querySelector("#btn-open-profile");
    if (state.banner){
      plate.style.setProperty("--plate",state.banner.bg);
      plate.style.setProperty("--rim",state.banner.border);
      plate.title="Профіль · "+state.banner.name;
    }
    const fan = root.querySelector(".ol-fan");
    const caption=root.querySelector(".ol-caption");
    if (window.DCARD_RANKED) refreshFan(root);
    else document.addEventListener("DOMContentLoaded",()=>refreshFan(root),{once:true});
    root.querySelector(".ol-edit").onclick=()=>root.querySelector("#btn-ranked-deck").click();
    root.onpointermove=e=>{
      if(e.pointerType!=="mouse" || SETTINGS.vfxLevel!=="full" || document.body.dataset.hall || !panel.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      root.querySelector(".ol-sky").style.transform="translateX("+((.5-e.clientX/innerWidth)*12)+"px)";
    };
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
    const categories=panel.querySelectorAll("[data-opponents]");
    const chooseCategory=mode=>{
      for(const button of categories) button.setAttribute("aria-pressed",String(mode===button.dataset.opponents));
      for(const section of panel.querySelectorAll(".trial")){
        section.hidden=mode!=="all" && (mode==="online")!==section.classList.contains("trial-online");
      }
      panel.dataset.group=mode;
      panel.scrollTop=0;
    };
    for (const button of categories) button.onclick=()=>chooseCategory(button.dataset.opponents);
    let entrance;
    function toggle(open) {
      entrance?.revert();
      if(open) chooseCategory("all");
      if (open && window.gsap && SETTINGS.vfxLevel==="full" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        entrance = gsap.from(panel.querySelectorAll(".trial"),{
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
        const buttons = Array.from(panel.querySelectorAll("button:enabled")).filter(b=>b.getClientRects().length);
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
    if (button.closest(".trial-action") && button.id) {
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
  function prepareSettings() {
    const settings = document.getElementById("settings-ov");
    const symbols = {gfx:"gfx",audio:"audio",game:"play",prof:"prof"};
    for (const tab of settings.querySelectorAll("[data-stab]")) {
      tab.innerHTML = stone + medal(symbols[tab.dataset.stab]) + tab.textContent.trim();
    }
    for (const row of settings.querySelectorAll(".set-row")) {
      const name = row.querySelector(".set-row-info b");
      const input = row.querySelector("input");
      if (input && name) input.setAttribute("aria-label", name.textContent);
    }
    if (!("showPopover" in HTMLElement.prototype)) return;
    function addHint(label, text) {
      const button = document.createElement("button");
      const tip = document.createElement("span");
      button.type = "button";
      button.className = "marble-help";
      button.textContent = "?";
      button.setAttribute("aria-label", "Пояснення · " + label.textContent.trim());
      tip.popover = "auto";
      tip.className = "marble-tip";
      tip.textContent = text;
      button.popoverTargetElement = tip;
      label.append(button, tip);
      tip.addEventListener("toggle", () => {
        if (!tip.matches(":popover-open")) return;
        const rect = button.getBoundingClientRect();
        tip.style.left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8)) + "px";
        tip.style.top = (rect.bottom + tip.offsetHeight + 12 < innerHeight
          ? rect.bottom + 6 : rect.top - tip.offsetHeight - 6) + "px";
      });
    }
    for (const text of settings.querySelectorAll(".set-row-info > span:not(.set-val-pill)")) {
      const label = text.parentElement.querySelector("b");
      addHint(label, text.textContent);
      text.remove();
    }
    for (const group of settings.querySelectorAll(".set-section:has(.set-preset-grid, #set-fps-group)")) {
      const lines = Array.from(group.querySelectorAll("button > span"), text => {
        const line = text.parentElement.querySelector("b").textContent.trim() + " — " + text.textContent;
        text.remove();
        return line;
      });
      addHint(group.querySelector(".set-sec-lbl"), lines.join("\n"));
    }
    settings.querySelector(".set-body").addEventListener("scroll", () => {
      settings.querySelector(".marble-tip:popover-open")?.hidePopover();
    });
  }
  prepareSettings();
  window.DCARD_OLYMPUS = {render,bind};
})();
