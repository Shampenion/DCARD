(function () {
  "use strict";
  // One engraving and one motion score per family. Keys with several faces
  // (d, h, p, g) use a different engraving for each rarity.
  const families = {
    stone: ["SIγVXλkbп", "#ecbb81", "M2 7 8 0 7 4 3 9 6 13 1 19 2 13 0 10Z M1 21 5 18 4 25Z", "translateY(-35%) rotate(-21deg)", "translateY(10%) scale(1.1,.78)", "translateY(-6%)"],
    steel: ["JMεYκx", "#bcdefd", "M0 27 3 9 8 3 5 14Z M3 28 9 15 7 24Z", "translate(-38%,27%) rotate(-84deg)", "translate(12%,-8%) rotate(22deg)", "rotate(-8deg)"],
    dart: ["БДПαδDQRUηLЇZ", "#facb8b", "M0 10 7 1 5 7 1 12Z M0 18 7 9 5 15 1 20Z M0 26 7 17 5 23 1 28Z", "translate(-40%,40%) scale(.55)", "translate(16%,-16%) scale(1.1)", "translate(-5%,5%)"],
    fang: ["PЦβjWμЩvΧ", "#ff9467", "M0 6 6 8 5 20 3 11Z M1 25 7 16 5 28 9 30 4 30Z", "scaleY(1.35) rotate(-12deg)", "scale(1.23,.71)", "scale(.94,1.12)"],
    tide: ["ШHзτщ", "#70e4f0", "M0 22Q2 8 9 15Q5 14 4 19Q1 25 8 29Q2 28 0 22M1 13Q2 5 7 6L5 11Z", "translate(-21%,18%) rotate(-35deg)", "translate(6%,-18%) rotate(14deg)", "translateY(5%)"],
    frost: ["Юyζi", "#adf0ff", "M3 3 6 13 3 22 0 13Z M7 16 8 28 4 24Z M1 24 3 31 0 29Z", "rotateY(-88deg) scale(.6)", "rotateY(28deg) scale(1.2)", "rotateY(-12deg)"],
    fire: ["ЖФχaGνЯΦфf", "#ff9958", "M6 30Q-3 25 2 11L3 18Q3 7 9 3Q5 11 6 17Q0 22 6 30", "translateY(22%) scale(.55,.25)", "translateY(-12%) scale(.94,1.3)", "scale(1.1,.88)"],
    leaf: ["12πρσбж3й8ψмtΩч", "#97db98", "M10 32Q1 26 2 11Q2 23 10 32M2 14Q-1 9 5 4ZM2 21Q7 18 7 13ZM4 26Q0 25 0 20ZM6 27Q9 25 9 20Z", "scale(.24) rotate(-43deg)", "scale(1.15) rotate(10deg)", "scale(.97) rotate(-4deg)"],
    vial: ["дF456ЙBKΔr", "#ffb6a9", "M4 4Q-2 14 4 14Q9 14 4 4M2 17Q-2 24 2 24Q6 24 2 17M6 24Q3 30 6 30Q9 30 6 24", "rotate(-53deg) translateY(12%)", "rotate(26deg) translateY(-7%)", "rotate(-11deg)"],
    guard: ["ГOгTиsm", "#76dccc", "M0 4 8 8 3 9 4 22 9 29 1 24Z M6 12 9 16 6 20Z", "rotateY(85deg) scale(.75)", "rotateY(-19deg) scale(1.22)", "rotateY(9deg) scale(.96)"],
    wing: ["υлΞω", "#ffdaab", "M-1 5Q5 6 8 15L3 12 7 18 3 17 7 23 6 27Q0 21-1 5", "translateY(25%) rotateZ(-20deg)", "translateY(-20%) rotateZ(8deg)", "translateY(4%)"],
    storm: ["zцoξ", "#ffe388", "M8 2 0 17 4 16 1 29 9 13 5 14Z", "translate(-11%,-30%) skewX(-28deg)", "translate(8%,10%) scale(1.2)", "translate(-7%,-5%)"],
    shade: ["lACθqEΘΨ", "#d099fc", "M6 2Q-6 20 9 31Q1 20 6 2M7 8 10 12 7 16 5 12Z", "perspective(250px) translateZ(-120px) rotate(45deg)", "rotate(-16deg) scale(1.16)", "rotate(5deg)"],
    orbit: ["7ιЧφЛwΣΛecNΠ", "#cab6ff", "M4 3 8 7 4 11 0 7ZM3 13 5 15 3 17 1 15ZM3 19 6 23 3 27 0 23Z", "rotate(-170deg) scale(.54)", "rotate(24deg) scale(1.14)", "rotate(-9deg)"],
    song: ["ΓΥ", "#83eee6", "M0 13H2V22H0ZM4 5H6V29H4ZM8 12H10V25H8Z", "rotate(-8deg) scaleX(.7)", "rotate(9deg) scaleX(1.16)", "rotate(-6deg)"],
    sun: ["И0u9ЄҐnш", "#ffd580", "M0 16 9 18 0 20Z M2 7 10 13 3 11Z M2 29 10 23 3 25Z", "rotateY(-120deg) scale(.4)", "rotateY(28deg) scale(1.16)", "rotateY(-9deg)"]
  };
  const byKey = new Map();
  byKey.set("Н", "steel");
  byKey.set("е", "tide");
  byKey.set("А", "fire");
  byKey.set("Т", "sun");
  for (const [family,[keys]] of Object.entries(families)) for (const key of keys) byKey.set(key,family);
  const variants = {
    d:["stone","steel","tide","steel","storm"], h:["leaf","vial","sun","vial","wing"],
    p:["leaf","vial","fang","shade","fang"], g:["leaf","tide","vial","sun","sun"]
  };
  // Each centre has its own material and silhouette. The battle effects reuse these parts.
  const originals = {
    ξ: `<g stroke-linejoin="round">
      <path d="M-3 20L6 17Q9 16 13 19L18 21H25Q28 21 27 24L18 26 26 25 35 18Q39 16 39 20L28 31 15 33 7 36Z" fill="#cf782c" stroke="#ffe494" stroke-width="1.4"/>
      <path d="M6 18Q9 17 13 20L18 22H26L17 25 10 23ZM15 29L27 27 38 19 27 30 15 32Z" fill="#fff0a8"/>
      <path d="M-3 19L2 16 13 34 7 38Z" fill="#6540a1" stroke="#ffd45d" stroke-width="1.6"/>
      <path d="M21 -2H33L22 8H29L13 20 18 11H11Z" fill="#59dfff" stroke="#e6ffff" stroke-width="1.6"/>
      <path d="M11 5L5 2 6 7 0 6M31 12L36 8 35 13 40 11" stroke="#65dbff" stroke-width="1.6" fill="none"/>
    </g>`,
    Ψ: `<path d="M17 15H20V34L18 37 16 34Z" fill="#965bd3" stroke="#f9d59c"/>
      <path d="M3 1L8 14 18 22 29 14 34 1 26 7 25 12 18 15 11 12 10 7Z" fill="#513080" stroke="#d7aeff" stroke-width="1.6"/>
      <path d="M18 -3L12 8 18 16 24 8Z" fill="#dd285e" stroke="#fff0bb"/>
      <path d="M18 -1L14 8 18 6 22 8Z" fill="#ffc6bf"/>
      <path d="M12 21H24M15 25L21 23M15 30L21 28" stroke="#ffcf67" stroke-width="1.8"/>`,
    Ω: `<path d="M1 36L13 29 15 22 6 16 4 9 16 17 18 4 20 17 31 10 29 17 21 23 22 29 35 36 23 34 19 31 18 37 15 31 9 35Z" fill="#bc7431" stroke="#ffdb81" stroke-linejoin="round"/>
      <path d="M16 17C4 21 -4 14 3 7Q5 2 11 5Q18 -7 25 4C36 1 41 18 27 18L32 11 21 15 18 6Z" fill="#208c6d" stroke="#8afec4" stroke-width="1.2"/>
      <path d="M7 8L11 12M25 8L21 12M14 24L18 20 22 24 18 28Z" fill="#fff7b2" stroke="#ffcc56"/>
      <circle cx="18" cy="3" r="3.5" fill="#ffdf82" stroke="#fff"/>`,
    G: `<g stroke-linejoin="round">
      <path d="M13 21L-5 7 10 10 5 3 24 14ZM10 26L-4 19 12 20Z" fill="#ff6730" stroke="#ffbe47" stroke-width="1.4"/>
      <path d="M14 19Q12 7 25 5L27 -1 30 5 39 13 36 17 27 14 25 24H15Z" fill="#ffa632" stroke="#fff0ad" stroke-width="1.6"/>
      <path d="M8 13Q10 3 23 2L16 9 18 9 12 16Z" fill="#fff3af"/>
      <path d="M26 7L32 10 28 11Z" fill="#5f261f"/>
      <path d="M26 20L38 18 32 25H21" fill="#c34a1f" stroke="#ffe181" stroke-width="1.5"/>
      <circle cx="15" cy="24" r="11" fill="#772b19" stroke="#ffaf27" stroke-width="3"/>
      <path d="M15 14V34M5 24H25M8 17L22 31M8 31L22 17" stroke="#ffb838" stroke-width="1.7"/>
      <circle cx="15" cy="24" r="5" fill="#ffac28" stroke="#fff5aa" stroke-width="1.4"/>
    </g>`,
    h4: `<g stroke-linejoin="round">
      <path d="M3 12Q-1 22 6 23Q4 30 12 30L18 37 24 30Q32 30 30 23Q37 22 33 12Z" fill="#c17421" stroke="#ffdf75" stroke-width="1.5"/>
      <path d="M7 18Q4 25 12 24L18 32 24 24Q32 25 29 18L18 21Z" fill="#ffcb48"/>
      <path d="M9 8L18 3 27 8 25 18 21 26 18 28 15 26 11 18Z" fill="#382444" stroke="#ffe193" stroke-width="1.4"/>
      <path d="M12 13L16 15 16 17 13 16ZM24 13L20 15 20 17 23 16ZM15 22H21L18 25Z" fill="#fff3b9"/>
      <path d="M18 3L21 8 18 13 15 8Z" fill="#ffcb49"/>
      <path d="M13 9C5 -8 -9 8 0 16Q6 21 8 14Q8 10 4 11M23 9C31 -8 45 8 36 16Q30 21 28 14Q28 10 32 11" fill="none" stroke="#ffc54f" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M12 7Q6 -2 0 5M24 7Q30 -2 36 5" fill="none" stroke="#fff8c4" stroke-width="1.7"/>
    </g>`,
    U: `<g transform="rotate(-40 18 18)" stroke-linejoin="round">
      <path d="M10 -2L6 18 10 38" fill="none" stroke="#ffedcc" stroke-width=".85"/>
      <path d="M9 -2C21 -2 26 7 27 15V21C26 29 21 38 9 38L14 34C20 32 22 26 23 20V16Q22 6 14 2Z" fill="#9c552a" stroke="#f9c36a" stroke-width="1.4"/>
      <path d="M14 0Q25 4 25 14M14 36Q25 32 25 22" fill="none" stroke="#fff1a7"/>
      <path d="M22 14H28V22H22Z" fill="#703223" stroke="#ffc76f"/>
      <path d="M-1 14L6 15 10 18 6 21 -1 22 2 18Z" fill="#f56e4c" stroke="#ffbd89"/>
      <path d="M3 18H34" stroke="#ffe2a3" stroke-width="1.7"/>
      <path d="M39 18L29 14 31 18 29 22Z" fill="#bbedf7" stroke="#fff"/>
    </g>`,
    R: `<g transform="rotate(34 18 18)" stroke-linejoin="round">
      <path d="M0 14L18 25 36 14" stroke="#d8edfe" fill="none"/>
      <path d="M15 10H21L20 28 22 35H14L16 28Z" fill="#9c5839" stroke="#ffbc77" stroke-width="1.3"/>
      <path d="M-2 16L3 8 12 4 18 8 24 4 33 8 38 16 23 9 18 12 13 9Z" fill="#497395" stroke="#b8ebff" stroke-width="1.6"/>
      <path d="M13 11H23V16H13Z" fill="#384050" stroke="#ffcf70"/>
      <path d="M18 24V4" stroke="#e7faff" stroke-width="2"/><path d="M18 -3L13 6 18 4 23 6ZM14 18L18 21 22 18 21 24 18 26 15 24Z" fill="#68d8f6" stroke="white"/>
    </g>`,
    Д: `<path d="M29 25A14 14 0 1 1 13 4Q-1 29 29 25" fill="#65bdb9" stroke="#ccfff0"/>
      <path d="M3 33L27 9" stroke="#fff6d9" stroke-width="2.2"/>
      <path d="M36 0L20 5 25 11 31 16ZM3 33L1 25 9 19 10 26 17 27 10 34Z" fill="#74efd2" stroke="#f1ffdc"/>
      <path d="M25 11L34 2M20 25L23 21M7 13L10 10" stroke="white"/>`,
    I: `<path d="M2 30L16 14 17 6 26 0 35 7 32 17 24 20 7 36Z" fill="#82412a" stroke="#f4bd71" stroke-width="1.3"/>
      <path d="M17 12L22 5 26 3 23 10 9 28M22 19L32 9 30 16Z" fill="#db9150"/>
      <path d="M15 14L23 22M19 5L32 16M5 28L11 34M9 24L15 30" stroke="#a4bdcb" stroke-width="2.6"/><path d="M19 4L29 12M15 13L21 19" stroke="white"/>`,
    X: `<g transform="rotate(39 18 18)" stroke-linejoin="round">
      <path d="M16 9H20V33L18 35 16 33Z" fill="#8b3a20" stroke="#ffba61" stroke-width="1.3"/>
      <path d="M16 19L20 17M16 23L20 21M16 27L20 25M16 31L20 29" stroke="#311930" stroke-width="2"/>
      <path d="M4 6H10L13 8H22L26 5H32V17H26L22 14H13L10 16H4Z" fill="#415772" stroke="#ceefff" stroke-width="1.4"/>
      <path d="M5 7H10L13 9H22L26 6H31L28 10H6Z" fill="#f6fbff"/>
      <path d="M4 13H10L14 11H26L31 15H27L22 13H12L9 15H4Z" fill="#1a273e"/>
      <path d="M10 7V15M26 6V16M15 33H21" stroke="#ffbe62" stroke-width="2"/>
      <path d="M18 4L23 10 18 16 13 10Z" fill="#0b345c" stroke="#f4bd59"/>
      <path d="M18 7L20 10 18 13 16 10Z" fill="#7cfaff"/>
    </g>`,
    Г: `<path d="M6 18Q0 6 13 3Q24 0 31 9L35 20 29 17 25 10Q17 5 11 13Z" fill="#c22438" stroke="#ff8470" stroke-width="1.3"/>
      <path d="M6 12L10 13M10 6L13 10M16 4L17 8M23 5L22 9M29 9L26 12" stroke="#6e1128" stroke-width="2"/>
      <path d="M5 28L9 15Q17 5 26 14L29 19 26 22 25 29 19 35 19 24 22 21 16 23 13 34 8 29 9 23Z" fill="#ce7432" stroke="#ffe2a1" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M10 18L16 13 23 14 26 17 16 18 9 22ZM19 24L22 21 20 32Z" fill="#ffe49b"/>
      <path d="M11 21L18 19 15 22 10 24ZM21 19L26 18 24 21 21 22Z" fill="#101629"/>
      <path d="M1 23L5 21M2 28L5 26" stroke="#ff7652" stroke-width="2"/>`,
    Ю: `<path d="M2 11H21C31 11 29 1 23 3Q19 4 20 7" fill="none" stroke="#d6faff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M6 16H28C37 16 35 6 31 7M2 22H21C31 22 28 35 21 32Q17 31 19 28" fill="none" stroke="#57c9ff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M2 19Q11 15 23 18L9 20ZM9 27L16 25 11 30ZM7 6L15 3 12 8ZM30 21L35 27 29 26Z" fill="#f4ffff"/>
      <path d="M4 14L13 14M15 23H22" stroke="#e7ffff" stroke-width="1.1"/>`,
    Є: `<g class="box-lid">
      <path d="M3 14L1 9Q0 5 5 4L25 1Q30 0 31 6L32 9Z" fill="#75285d" stroke="#ffbe62" stroke-width="1.5"/>
      <path d="M6 5L8 13M24 2L26 10" stroke="#ffe38c" stroke-width="2.3"/>
      </g>
      <path d="M5 17L13 10 16 15 23 7 23 13 30 11 28 20Z" fill="#c67cff"/>
      <path d="M18 4L20 12 26 15 20 17 18 24 16 17 10 15 16 12Z" fill="#fff3b5"/>
      <path d="M3 17H33L31 32H5Z" fill="#641e42" stroke="#ffbf53" stroke-width="1.6"/>
      <path d="M4 19H32V22H4Z" fill="#cc5041"/>
      <path d="M9 18V31M27 18V31M5 30H31" stroke="#f6ac46" stroke-width="2.2"/>
      <path d="M13 23Q18 16 23 23Q18 30 13 23" fill="#16213b" stroke="#ffefa7" stroke-width="1.4"/>
      <circle cx="18" cy="23" r="2.2" fill="#6affed"/>
      <path d="M3 32H9M27 32H33" stroke="#ffe293" stroke-width="2.4"/>`
  };
  function engrave(t,r,svg) {
    const family = variants[t]?.[r] || byKey.get(t);
    if (!svg || !family) return svg;
    const [,tint,edge] = families[family];
    const original = svg.includes("data-card-art") ? null : originals[t+r] || originals[t];
    const motif = original || svg
      .replace(/^<svg[^>]*>|<\/svg>$/g,"")
      .replace(/<animate(?:Transform)?\b[^>]*\/>/g,"");
    // The SVG cache assigns fresh gradient ids to each instance.
    const code = t.codePointAt(0) + r*19;
    const points = 3 + (code % 4);
    const sparks = Array.from({length:points},(_,i)=>
      `<path transform="rotate(${code%60+i*360/points} 18 18)" d="M18 -4 19 0 18 2 17 0Z"/>`).join("");
    return `<svg class="relic-glyph" viewBox="-8 -5 52 46" aria-hidden="true" data-school="${family}" data-phase="${code%11}" style="--tint:${tint}">
      <g class="rg-etch" fill="${tint}"${t==="G" || t==="ξ" || t==="h" && r===4 ? ' display="none"' : ""}>
        <path d="${edge}" transform="translate(-7 0)"/>
        <path d="${edge}" transform="translate(43 0) scale(-1 1)"/>
      </g>
      <g class="rg-rays" fill="#fff0b7">${sparks}</g>
      <g class="rg-heart">${motif}</g>
    </svg>`;
  }
  function play(host, battle = false) {
    const art = host.querySelector(".relic-glyph, .da-object");
    if (!art?.animate || matchMedia("(prefers-reduced-motion:reduce)").matches || SETTINGS.vfxLevel === "minimal") return;
    const family = families[art.dataset.school];
    if (!family) return;
    const [, , , wind, peak, settle] = family;
    const full = SETTINGS.vfxLevel === "full";
    const phase = Number(art.dataset.phase);
    const duration = (battle ? 385 : 690) + phase * (battle ? 5 : 14);
    function run(node, frames) {
      for (const previous of node.getAnimations()) if (previous.id === "ol-relic") previous.cancel();
      const anim = node.animate(frames,{id:"ol-relic",duration,easing:"cubic-bezier(.22,.66,.32,1)"});
      if (battle) {
        const release = MatchCleanup.onDestroy(()=>anim.cancel());
        anim.finished.then(release,release);
      }
    }
    const shared = art.classList.contains("da-object");
    run(shared ? art : art.querySelector(".rg-heart"),[
      {transform:wind,opacity:.45},{transform:peak,opacity:1,offset:.42},
      {transform:settle,offset:.72},{transform:"none"}
    ]);
    if (shared || !full) return;
    run(art.querySelector(".rg-etch"),[
      {transform:"scaleX(.35)",opacity:0},{transform:"scaleX(1.13)",opacity:1},
      {transform:"scaleX(1)",opacity:.72}
    ]);
    run(art.querySelector(".rg-rays"),[
      {transform:"scale(.4)",opacity:0},{opacity:1,offset:.32},
      {transform:"rotate("+(phase%2 ? 68 : -68)+"deg) scale(1.52)",opacity:0}
    ]);
    run(art,[{transform:"perspective(340px) rotateY("+(phase-5)*7+"deg)"},
      {transform:"perspective(340px) translateZ(38px)"},{transform:"none"}]);
  }
  window.DCARD_RELICS = {engrave,play,school:c=>variants[c.t]?.[c.r] || byKey.get(c.t)};
})();
