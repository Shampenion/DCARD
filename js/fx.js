// ==========================================

// DCARD V75 — ВІЗУАЛЬНІ ЕФЕКТИ ТА АНІМАЦІЇ (js/fx.js)

// Оптимізовані сцени карт, аури, спалахи, шлейфи та підказки без фонових витоків

// ==========================================

async function altarAwakeningIntro(myGame) {
 if (myGame !== gameId) return;
 const table = $("tbl"), ringEl = $("ring");
 const cards = Array.from($("hand").children);
 const seats = P.map((_, i) => $("p" + i)).filter(Boolean);
 const quiet = SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches;
 const animations = [];
 const release = MatchCleanup.onDestroy(() => animations.forEach(a => a.cancel()));
 // Відкриваємо елементи до запуску ефектів. Скасування анімації не блокує хід.
 function reveal(el, from, duration, delay = 0) {
   if (!el) return;
   el.style.opacity = "";
   if (el === table || el === ringEl || seats.includes(el)) el.style.transform = "";
   if (!quiet && el.animate) {
     animations.push(el.animate([{opacity:0,transform:from},{}],
       {duration,delay,easing:"cubic-bezier(.18,.8,.3,1.06)",fill:"backwards"}));
   }
 }
 reveal(table,"scale(.84)",420);
 reveal(ringEl,"rotate(-24deg) scale(.9)",520);
 seats.forEach((seat,i) => {
   const arc = seat.querySelector(".hp-fill-arc");
   if (arc) arc.setAttribute("stroke-dasharray","169.65 226.2");
   reveal(seat,"translate(-50%,-50%) scale(.75)",300,140+i*55);
 });
 if (quiet) {
   cards.forEach(card => { card.style.opacity = ""; });
   release();
   return;
 }
 const bounds = $("stage").getBoundingClientRect();
 const x = bounds.left + bounds.width/2, y = bounds.top + bounds.height/2;
 const rects = cards.map(card => card.getBoundingClientRect());
 cards.forEach((card,i) => {
   const b = rects[i];
   reveal(card, "translate("+(x-b.left-b.width/2)+"px,"+(y-b.top-b.height/2)+"px) rotate("+
     ((i-(cards.length-1)/2)*11)+"deg) scale(.32)",360,400+i*36);
 });
 snd("thud");
 if (!document.body.matches(".gfx-no-glow,.perf-no-blur") && SETTINGS.vfxLevel !== "minimal") {
   ring(x,y,"#e9c98a", Math.min(bounds.width,bounds.height)*.64);
   sparkBurst(x,y,["#efba59","#3fa796","#fff3cf"],16,100);
 }
 await sl(400);
 if (myGame !== gameId) return;
 snd("cardShuffle",{count:5});
 await sl(360+cards.length*36);
 if (myGame !== gameId) return;
 release();
 animations.forEach(animation => animation.cancel());
}

function initArenaBg(id) {
 const bg = $("arena-bg");
 if (!bg) return;
 if (!id) {
  bg.replaceChildren();
  delete bg.dataset.scene;
  return;
 }
 const calm = !SETTINGS.arenaBgAnim || SETTINGS.vfxLevel === "minimal" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
 const density = calm ? 0 : (SETTINGS.vfxLevel === "full" ? 1 : 0.4) * (innerWidth <= 767 ? .6 : 1);
 const key = id + ":" + density;
 if (bg.dataset.scene === key) return;
 const art = name => window.DCARD_ARENA_ART?.getScene(name) || "";

 // Створюємо лише активну арену. Для затемнення потрібні обидві фази.
 switch (id) {
  case "classic": {
   // 1. Класична арена: золоті пилинки у променях святилища
   let cmoteHtml = "";
   for (let i = 0; i < Math.round(18 * density); i++) {
    const left = (4 + Math.random() * 92).toFixed(1);
    const top = (10 + Math.random() * 80).toFixed(1);
    const sz = (3 + Math.random() * 4.2).toFixed(1);
    const dur = (6.5 + Math.random() * 5.5).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const dx = ((Math.random() - 0.5) * 44).toFixed(0);
    const dy = (-16 - Math.random() * 34).toFixed(0);
    cmoteHtml += `<span class="ar-cmote" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--dx:${dx}px;--dy:${dy}px"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-classic">${art("classic")}<div class="classic-rays"></div><div class="ar-scrim"></div>${cmoteHtml}</div>`;
   break;
  }
  case "permafrost": {
   // 2. Вічні мерзлоти: кристали снігу
   let snowHtml = "";
   const flakeSvg = `<svg viewBox="0 0 24 24" width="100%" height="100%"><g stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/><circle cx="12" cy="12" r="2" fill="#fff" stroke="none"/></g></svg>`;
   for (let i = 0; i < Math.round(26 * density); i++) {
    const left = (Math.random() * 104 - 2).toFixed(1);
    const size = (7 + Math.random() * 10).toFixed(1);
    const dur = (5.5 + Math.random() * 5.5).toFixed(2);
    const del = (-Math.random() * 8).toFixed(2);
    const drift = ((Math.random() - 0.5) * 95).toFixed(0);
    const op = (0.3 + Math.random() * 0.48).toFixed(2);
    snowHtml += `<span class="ar-snow" style="left:${left}%;width:${size}px;height:${size}px;--dur:${dur}s;--del:${del}s;--drift:${drift}px;--op:${op}">${flakeSvg}</span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-frost">${art("permafrost")}<div class="frost-aurora"></div><div class="ar-scrim"></div>${snowHtml}</div>`;
   break;
  }
  case "forest": {
   // 3. Таємний ліс: витончені знаки ? у тумані
   let qHtml = "";
   for (let i = 0; i < Math.round(14 * density); i++) {
    const left = (4 + Math.random() * 92).toFixed(1);
    const top = (18 + Math.random() * 70).toFixed(1);
    const size = (15 + Math.random() * 20).toFixed(0);
    const dur = (6 + Math.random() * 5).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const op = (0.14 + Math.random() * 0.22).toFixed(2);
    qHtml += `<span class="ar-qmark" style="left:${left}%;top:${top}%;font-size:${size}px;--dur:${dur}s;--del:${del}s;--op:${op}">?</span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-forest">${art("forest")}<div class="forest-rays"></div><div class="forest-mist"></div><div class="ar-scrim"></div>${qHtml}</div>`;
   break;
  }
  case "swamp": {
   // 4. Болото Гідри: світлячки й бульбашки
   let fireflyHtml = "";
   for (let i = 0; i < Math.round(20 * density); i++) {
    const left = (4 + Math.random() * 92).toFixed(1);
    const top = (12 + Math.random() * 78).toFixed(1);
    const sz = (3.8 + Math.random() * 4.5).toFixed(1);
    const dur = (5.5 + Math.random() * 5.5).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const dx = ((Math.random() - 0.5) * 64).toFixed(0);
    const dy = (-18 - Math.random() * 42).toFixed(0);
    fireflyHtml += `<span class="ar-firefly" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--dx:${dx}px;--dy:${dy}px"></span>`;
   }
   let sbubHtml = "";
   for (let i = 0; i < Math.round(14 * density); i++) {
    const left = (6 + Math.random() * 88).toFixed(1);
    const bottom = (4 + Math.random() * 26).toFixed(1);
    const sz = (7 + Math.random() * 12).toFixed(0);
    const dur = (5 + Math.random() * 4.5).toFixed(2);
    const del = (-Math.random() * 6).toFixed(2);
    sbubHtml += `<span class="ar-sbubble" style="left:${left}%;bottom:${bottom}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-swamp">${art("swamp")}<div class="swamp-mist"></div><div class="ar-scrim"></div>${fireflyHtml}${sbubHtml}</div>`;
   break;
  }
  case "colosseum": {
   // 5. Кривавий Колізей: багряні пелюстки
   let petalHtml = "";
   for (let i = 0; i < Math.round(22 * density); i++) {
    const left = (Math.random() * 102 - 1).toFixed(1);
    const dur = (6 + Math.random() * 5.5).toFixed(2);
    const del = (-Math.random() * 8).toFixed(2);
    const drift = ((Math.random() - 0.5) * 120).toFixed(0);
    const op = (0.36 + Math.random() * 0.44).toFixed(2);
    petalHtml += `<span class="ar-petal" style="left:${left}%;--dur:${dur}s;--del:${del}s;--drift:${drift}px;--op:${op}"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-colosseum">${art("colosseum")}<div class="ar-scrim"></div>${petalHtml}</div>`;
   break;
  }
  case "mirror": {
   // 6. Дзеркальна арена: кришталеві рунічні уламки
   const shardShapes = ["12,2 28,8 22,30 4,22", "16,2 30,14 18,32 4,18", "8,4 28,4 24,28 6,24", "16,2 28,24 6,28"];
   const runeGlyphs = ["M12 11l4 5-4 5M16 11l-4 5 4 5", "M11 16h10M16 11v10", "M12 12l8 8M20 12l-8 8", "M16 10l5 11H11z"];
   let mshardHtml = "";
   for (let i = 0; i < Math.round(18 * density); i++) {
    const left = (3 + Math.random() * 94).toFixed(1);
    const top = (6 + Math.random() * 86).toFixed(1);
    const sz = (20 + Math.random() * 22).toFixed(0);
    const dur = (6 + Math.random() * 5.5).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const dx = ((Math.random() - 0.5) * 30).toFixed(0);
    const dy = (-12 - Math.random() * 22).toFixed(0);
    const r0 = ((Math.random() - 0.5) * 38).toFixed(0);
    const r1 = (parseFloat(r0) + (Math.random() - 0.5) * 32).toFixed(0);
    const op = (0.3 + Math.random() * 0.36).toFixed(2);
    const poly = shardShapes[i % shardShapes.length];
    const rg = runeGlyphs[i % runeGlyphs.length];
    mshardHtml += `<span class="ar-mshard" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--dx:${dx}px;--dy:${dy}px;--r0:${r0}deg;--r1:${r1}deg;--op:${op}"><svg viewBox="0 0 32 32" width="100%" height="100%"><polygon points="${poly}" fill="rgba(203,213,225,0.14)" stroke="#e2e8f0" stroke-width="1.1"/><line x1="8" y1="8" x2="22" y2="22" stroke="rgba(255,255,255,0.52)" stroke-width="0.9"/><path d="${rg}" fill="none" stroke="#93c5fd" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/></svg></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-mirror">${art("mirror")}<div class="mirror-beams"></div><div class="ar-scrim"></div>${mshardHtml}</div>`;
   break;
  }
  case "forge": {
   // 7. Кузня Гефеста: висхідні іскри
   let emberHtml = "";
   for (let i = 0; i < Math.round(26 * density); i++) {
    const left = (2 + Math.random() * 96).toFixed(1);
    const sz = (2.8 + Math.random() * 4.8).toFixed(1);
    const dur = (4.8 + Math.random() * 4.8).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const drift = ((Math.random() - 0.5) * 85).toFixed(0);
    const op = (0.48 + Math.random() * 0.4).toFixed(2);
    emberHtml += `<span class="ar-ember" style="left:${left}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--drift:${drift}px;--op:${op}"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-forge">${art("forge")}<div class="forge-smoke"></div><div class="ar-scrim"></div>${emberHtml}</div>`;
   break;
  }
  case "eclipse": {
   // 8. Храм Світил: золоті пилинки (День) і сузір'я (Ніч)
   let sunDustHtml = "";
   for (let i = 0; i < Math.round(20 * density); i++) {
    const left = (4 + Math.random() * 92).toFixed(1);
    const top = (8 + Math.random() * 82).toFixed(1);
    const sz = (3 + Math.random() * 4).toFixed(1);
    const dur = (5.5 + Math.random() * 5).toFixed(2);
    const del = (-Math.random() * 6).toFixed(2);
    const dx = ((Math.random() - 0.5) * 46).toFixed(0);
    const dy = (-14 - Math.random() * 32).toFixed(0);
    sunDustHtml += `<span class="ar-sindust" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--dx:${dx}px;--dy:${dy}px"></span>`;
   }
   let starHtml = "";
   for (let i = 0; i < Math.round(30 * density); i++) {
    const left = (2 + Math.random() * 96).toFixed(1);
    const top = (3 + Math.random() * 68).toFixed(1);
    const sz = (1.8 + Math.random() * 2.8).toFixed(1);
    const dur = (3.2 + Math.random() * 4).toFixed(2);
    const del = (-Math.random() * 5).toFixed(2);
    starHtml += `<span class="ar-star" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-eclipse"><div class="ec-day">${art("eclipse-day")}<div class="sun-rays"></div><div class="ar-scrim"></div>${sunDustHtml}</div><div class="ec-night">${art("eclipse-night")}<div class="night-mist"></div><div class="ar-scrim"></div>${starHtml}</div></div>`;
   break;
  }
  case "astral": {
   // 9. Астральний вимір: зоряне поле 5 рідкостей
   const astCols = ["#34d399", "#38bdf8", "#c084fc", "#fb7185", "#fde047"];
   let astStarHtml = "";
   for (let i = 0; i < Math.round(34 * density); i++) {
    const left = (2 + Math.random() * 96).toFixed(1);
    const top = (3 + Math.random() * 92).toFixed(1);
    const sz = (1.8 + Math.random() * 2.8).toFixed(1);
    const dur = (3.4 + Math.random() * 4.5).toFixed(2);
    const del = (-Math.random() * 6).toFixed(2);
    const sc = astCols[i % astCols.length];
    astStarHtml += `<span class="ar-ast-star" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--sc:${sc}"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-astral">${art("astral")}<div class="astral-nebula"></div><div class="astral-res-glow"></div><div class="ar-scrim"></div>${astStarHtml}</div>`;
   break;
  }
  case "pantheon": {
   // 10. Пантеон Титанів: небесне пір'я та золоті іскри
   let featherHtml = "";
   for (let i = 0; i < Math.round(20 * density); i++) {
    const left = (3 + Math.random() * 94).toFixed(1);
    const top = (6 + Math.random() * 84).toFixed(1);
    const sz = (10 + Math.random() * 11).toFixed(0);
    const dur = (6.5 + Math.random() * 6).toFixed(2);
    const del = (-Math.random() * 7).toFixed(2);
    const drift = ((Math.random() - 0.5) * 88).toFixed(0);
    const isFeather = i % 2 === 0;
    featherHtml += isFeather
     ? `<span class="ar-feather" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;--dur:${dur}s;--del:${del}s;--drift:${drift}px"><svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M20 4C12 5 6 11 4 20c5-1 11-5 14-12-2 1-4 1-6 1 3-2 6-4 8-5z" fill="#fde68a" opacity="0.78"/></svg></span>`
     : `<span class="ar-panspark" style="left:${left}%;top:${top}%;width:${(sz * 0.42).toFixed(1)}px;height:${(sz * 0.42).toFixed(1)}px;--dur:${dur}s;--del:${del}s;--drift:${drift}px"></span>`;
   }
   bg.innerHTML = `<div class="ar-layer ar-pantheon">${art("pantheon")}<div class="pantheon-rays"></div><div class="pantheon-clouds"></div><div class="ar-scrim"></div>${featherHtml}</div>`;
   break;
  }
  default:
   bg.replaceChildren();
 }
 bg.dataset.scene = key;
}

function tablePulseFx(col = "#e2b86b", strong = false) {
 if (document.body && document.body.classList.contains("perf-no-arena-anim")) return;
 if (window.vfxParticleScale && vfxParticleScale(false) <= 0) return;
 const tbl = $("tbl");
 if (!tbl || !tbl.animate) return;
 const rp = document.createElement("div");
 rp.className = "tbl-ripple";
 rp.style.setProperty("--tr-c", col || "#e2b86b");
 tbl.appendChild(rp);
 rp.animate([
  { transform: "scale(0.18)", opacity: strong ? 0.72 : 0.48 },
  { transform: `scale(${strong ? 1.56 : 1.38})`, opacity: 0 }
 ], { duration: strong ? 620 : 520, easing: "cubic-bezier(.16,.82,.28,1)" }).finished.then(() => rp.remove(), () => rp.remove());
}

function applyArena(arena) {
 initArenaBg(arena?.id);
 CUR_ARENA = arena;
 DCARD_SANCTUARY.drawArena(arena?.id);
 document.body.classList.remove("arena-classic", "arena-permafrost", "arena-forest", "arena-swamp", "arena-colosseum", "arena-mirror", "arena-forge", "arena-eclipse", "arena-pantheon", "arena-astral", "phase-day", "phase-night", "ast-r0", "ast-r1", "ast-r2", "ast-r3", "ast-r4");
 const pill = $("arena-pill");
 if (!arena) {
 if (pill) { pill.className = ""; pill.textContent = ""; }
 return;
 }
 document.body.classList.add("arena-" + arena.id);
 if (arena.id === "eclipse" && typeof setEclipsePhase === "function") {
 setEclipsePhase("day", 1);
 } else if (arena.id === "astral" && typeof setAstralRarity === "function") {
 setAstralRarity(0, false);
 } else if (pill) {
 pill.className = "show " + arena.id;
 pill.innerHTML = `<span>${arena.icon}</span><span>${arena.name}</span><span style="opacity:.75">· ${arena.shortRule}</span>`;
 pill.title = `Арена «${arena.name}»: ${arena.rule}`;
 }
}

function reforgeAnvilFx(pIdx, cardIdx, newCard) {
 const C = seatC(pIdx);
 snd("anvil");
 shock(C.x, C.y, "#fb923c", 160);
 ring(C.x, C.y, "#fde047", 120);
 sparkBurst(C.x, C.y, ["#fef08a", "#fb923c", "#ef4444", "#ffffff"], 26, 125);
 pop(pIdx, newCard.b ? "ЗАГАРТОВАНО +8!" : `ПЕРЕКОВАНО: ${R[newCard.r].n.toUpperCase()}!`, "#fde047");
 if (pIdx === 0) {
 renderHand();
 const cardDom = $("hand") && $("hand").children[cardIdx];
 if (cardDom) {
  const r = cardDom.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  sparkBurst(cx, cy, ["#fef08a", "#fb923c", "#ffffff"], 24, 110);
  if (cardDom.animate) {
   cardDom.animate([
    { transform: "scale(1.25) rotate(-6deg)", filter: "brightness(2.4) drop-shadow(0 0 22px #fb923c)" },
    { transform: "scale(1) rotate(0deg)", filter: "brightness(1)" }
   ], { duration: 420, easing: "ease-out" });
  }
 }
 }
}

let _aaUid = 0;

const ARENA_INTRO_THEMES = {
 classic: {
  c1: "#e8be6b",
  c2: "#3fa796",
  c3: "#fde68a",
  bg: "radial-gradient(circle at 50% 46%, rgba(232,190,107,0.44) 0%, rgba(24,52,58,0.88) 44%, rgba(6,10,16,0.97) 78%, #030508 100%)",
  mist: "radial-gradient(ellipse 62% 38% at 30% 62%, rgba(232,190,107,0.22), transparent 72%), radial-gradient(ellipse 58% 36% at 72% 40%, rgba(63,167,150,0.20), transparent 72%)",
  particles: "dust",
  count: 22,
  snd: "swap"
 },
 permafrost: {
  c1: "#7dd3fc",
  c2: "#e0f2fe",
  c3: "#38bdf8",
  bg: "radial-gradient(circle at 50% 44%, rgba(56,189,248,0.52) 0%, rgba(12,48,78,0.92) 45%, rgba(4,14,28,0.98) 78%, #02060c 100%)",
  mist: "radial-gradient(ellipse 68% 42% at 28% 34%, rgba(125,211,252,0.28), transparent 72%), radial-gradient(ellipse 64% 40% at 74% 66%, rgba(45,212,191,0.22), transparent 72%)",
  particles: "snow",
  count: 26,
  snd: "ice"
 },
 forest: {
  c1: "#5eead4",
  c2: "#34d399",
  c3: "#ccfbf1",
  bg: "radial-gradient(circle at 50% 46%, rgba(45,212,191,0.48) 0%, rgba(8,52,48,0.92) 44%, rgba(3,18,18,0.98) 78%, #010808 100%)",
  mist: "radial-gradient(ellipse 70% 40% at 26% 68%, rgba(52,211,153,0.26), transparent 72%), radial-gradient(ellipse 64% 38% at 76% 42%, rgba(94,234,212,0.24), transparent 72%)",
  particles: "spores",
  count: 24,
  snd: "wind"
 },
 swamp: {
  c1: "#a3e635",
  c2: "#4ade80",
  c3: "#ecfccb",
  bg: "radial-gradient(circle at 50% 48%, rgba(132,204,22,0.48) 0%, rgba(14,56,28,0.92) 45%, rgba(4,18,10,0.98) 78%, #020804 100%)",
  mist: "radial-gradient(ellipse 72% 40% at 32% 72%, rgba(163,230,53,0.28), transparent 72%), radial-gradient(ellipse 66% 36% at 72% 58%, rgba(34,197,94,0.24), transparent 72%)",
  particles: "bubbles",
  count: 22,
  snd: "poison"
 },
 colosseum: {
  c1: "#fb7185",
  c2: "#e11d48",
  c3: "#f97316",
  bg: "radial-gradient(circle at 50% 46%, rgba(225,29,72,0.54) 0%, rgba(72,12,26,0.92) 44%, rgba(20,4,9,0.98) 78%, #080204 100%)",
  mist: "radial-gradient(ellipse 62% 38% at 24% 38%, rgba(249,115,22,0.24), transparent 72%), radial-gradient(ellipse 66% 40% at 76% 62%, rgba(225,29,72,0.30), transparent 72%)",
  particles: "petals",
  count: 24,
  snd: "slice"
 },
 mirror: {
  c1: "#f1f5f9",
  c2: "#93c5fd",
  c3: "#e2e8f0",
  bg: "radial-gradient(circle at 50% 46%, rgba(226,232,240,0.40) 0%, rgba(30,48,88,0.92) 45%, rgba(9,14,30,0.98) 78%, #040610 100%)",
  mist: "radial-gradient(ellipse 66% 38% at 30% 42%, rgba(147,197,253,0.24), transparent 72%), radial-gradient(ellipse 60% 36% at 72% 58%, rgba(248,250,252,0.20), transparent 72%)",
  particles: "shards",
  count: 24,
  snd: "shield"
 },
 forge: {
  c1: "#fb923c",
  c2: "#facc15",
  c3: "#ef4444",
  bg: "radial-gradient(circle at 50% 48%, rgba(251,146,60,0.54) 0%, rgba(84,22,10,0.92) 44%, rgba(22,6,3,0.98) 78%, #0a0201 100%)",
  mist: "radial-gradient(ellipse 68% 42% at 50% 76%, rgba(239,68,68,0.32), transparent 72%), radial-gradient(ellipse 60% 36% at 68% 36%, rgba(250,204,21,0.20), transparent 72%)",
  particles: "sparks",
  count: 28,
  snd: "anvil"
 },
 eclipse: {
  c1: "#fbbf24",
  c2: "#a78bfa",
  c3: "#fde047",
  bg: "radial-gradient(circle at 50% 46%, rgba(251,191,36,0.44) 0%, rgba(44,24,86,0.92) 46%, rgba(10,8,28,0.98) 78%, #04040e 100%)",
  mist: "radial-gradient(ellipse 62% 40% at 28% 42%, rgba(251,191,36,0.24), transparent 72%), radial-gradient(ellipse 62% 40% at 74% 58%, rgba(167,139,250,0.28), transparent 72%)",
  particles: "celestial",
  count: 24,
  snd: "draftIntro"
 },
 pantheon: {
  c1: "#fde047",
  c2: "#f59e0b",
  c3: "#fffbeb",
  bg: "radial-gradient(circle at 50% 44%, rgba(253,224,71,0.52) 0%, rgba(88,52,12,0.92) 44%, rgba(22,12,4,0.98) 78%, #0a0502 100%)",
  mist: "radial-gradient(ellipse 68% 40% at 50% 34%, rgba(253,224,71,0.28), transparent 72%), radial-gradient(ellipse 64% 38% at 50% 72%, rgba(245,158,11,0.24), transparent 72%)",
  particles: "feathers",
  count: 22,
  snd: "bloom"
 },
 astral: {
  c1: "#e879f9",
  c2: "#38bdf8",
  c3: "#c084fc",
  bg: "radial-gradient(circle at 50% 46%, rgba(217,70,239,0.48) 0%, rgba(42,20,86,0.92) 44%, rgba(10,8,30,0.98) 78%, #04030e 100%)",
  mist: "radial-gradient(ellipse 66% 40% at 26% 38%, rgba(232,121,249,0.28), transparent 72%), radial-gradient(ellipse 66% 40% at 74% 64%, rgba(56,189,248,0.26), transparent 72%)",
  particles: "stars",
  count: 26,
  snd: "draftIntro"
 }
};

function buildArenaIntroEmblem(arenaId, fallbackIcon) {
 const u = "aa" + (++_aaUid);
 switch (arenaId) {
  case "classic":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="48%" stop-color="#e8be6b"/><stop offset="100%" stop-color="#8a5a18"/></linearGradient>
     <linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5eead4"/><stop offset="100%" stop-color="#0f766e"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <circle cx="60" cy="60" r="50" fill="none" stroke="url(#${u}g)" stroke-width="1.2" stroke-dasharray="6 6" opacity="0.62"/>
     <path d="M60 6V15M60 105V114M6 60H15M105 60H114M21 21L27 27M93 93L99 99M99 21L93 27M27 93L21 99" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" opacity="0.58"/>
    </g>
    <g class="aa-svg-float">
     <polygon points="60,21 94,39 26,39" fill="url(#${u}g)" fill-opacity="0.26" stroke="url(#${u}g)" stroke-width="2.2" stroke-linejoin="round"/>
     <rect x="24" y="39" width="72" height="6" rx="1.6" fill="url(#${u}g)"/>
     <g fill="url(#${u}g)" stroke="#fffbeb" stroke-width="0.7" opacity="0.96">
      <rect x="31" y="47" width="8.5" height="36" rx="1.5"/>
      <rect x="55.75" y="47" width="8.5" height="36" rx="1.5"/>
      <rect x="80.5" y="47" width="8.5" height="36" rx="1.5"/>
     </g>
     <path d="M35.25 49V81M60 49V81M84.75 49V81" stroke="#451a03" stroke-width="1.3" opacity="0.45"/>
     <rect x="22" y="83" width="76" height="6.5" rx="2" fill="url(#${u}g)"/>
     <rect x="17" y="90" width="86" height="5.5" rx="2" fill="url(#${u}g)" opacity="0.82"/>
     <polygon class="aa-svg-pulse" points="60,25.5 64.5,31.5 60,37.5 55.5,31.5" fill="url(#${u}t)" stroke="#fffbeb" stroke-width="1"/>
    </g>
   </svg>`;

  case "permafrost":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}i" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
     <radialGradient id="${u}c" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></radialGradient>
    </defs>
    <g class="aa-svg-spin-rev">
     <polygon points="60,11 102,35.5 102,84.5 60,109 18,84.5 18,35.5" fill="none" stroke="#7dd3fc" stroke-width="1.3" stroke-dasharray="10 6" opacity="0.65"/>
    </g>
    <g class="aa-svg-spin">
     <g stroke="url(#${u}i)" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M60 14V106M20 37L100 83M100 37L20 83" stroke-width="3.2"/>
      <path d="M60 25L51 17M60 25L69 17M60 95L51 103M60 95L69 103" stroke-width="2.3"/>
      <path d="M30 43L27 31M30 43L18 46M90 77L93 89M90 77L102 74" stroke-width="2.3"/>
      <path d="M90 43L93 31M90 43L102 46M30 77L27 89M30 77L18 74" stroke-width="2.3"/>
      <path d="M60 39L53 33M60 39L67 33M60 81L53 87M60 81L67 87" stroke-width="1.7" opacity="0.85"/>
     </g>
    </g>
    <g class="aa-svg-pulse">
     <polygon points="60,41 76,50.5 76,69.5 60,79 44,69.5 44,50.5" fill="url(#${u}c)" fill-opacity="0.32" stroke="#e0f2fe" stroke-width="2"/>
     <polygon points="60,49 69,54.5 69,65.5 60,71 51,65.5 51,54.5" fill="url(#${u}c)" stroke="#ffffff" stroke-width="1.3"/>
     <circle cx="60" cy="60" r="3.4" fill="#ffffff"/>
    </g>
   </svg>`;

  case "forest":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ccfbf1"/><stop offset="46%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#065f46"/></linearGradient>
     <linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#0d9488"/></linearGradient>
    </defs>
    <g class="aa-svg-spin-rev">
     <circle cx="60" cy="60" r="49" fill="none" stroke="#5eead4" stroke-width="1.2" stroke-dasharray="4 7" opacity="0.58"/>
    </g>
    <path d="M84 26A39 39 0 1 0 92 84A32 32 0 1 1 84 26Z" fill="url(#${u}m)" fill-opacity="0.22" stroke="#99f6e4" stroke-width="1.4" opacity="0.8"/>
    <g class="aa-svg-float">
     <polygon points="60,18 37,52 49,52 30,76 46,76 25,94 95,94 74,76 90,76 71,52 83,52" fill="url(#${u}f)" stroke="#ccfbf1" stroke-width="1.7" stroke-linejoin="round"/>
     <path d="M60 22V104" stroke="#042f2e" stroke-width="2.4" stroke-linecap="round" opacity="0.48"/>
     <rect x="56" y="94" width="8" height="12" rx="2" fill="#34d399" stroke="#ccfbf1" stroke-width="1.1"/>
     <g class="aa-svg-pulse">
      <path d="M44 66C49 58.5 55 55 60 55C65 55 71 58.5 76 66C71 73.5 65 77 60 77C55 77 49 73.5 44 66Z" fill="#042f2e" stroke="#99f6e4" stroke-width="1.6"/>
      <polygon points="60,59 64.5,66 60,73 55.5,66" fill="#ccfbf1"/>
     </g>
    </g>
   </svg>`;

  case "swamp":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecfccb"/><stop offset="52%" stop-color="#84cc16"/><stop offset="100%" stop-color="#14532d"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <circle cx="60" cy="60" r="49" fill="none" stroke="#a3e635" stroke-width="1.4" stroke-dasharray="14 6 3 6" opacity="0.62"/>
    </g>
    <g class="aa-svg-float">
     <path d="M27 34C20 48 22 65 34 75M93 34C100 48 98 65 86 75" fill="none" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>
     <path d="M60 20C39 20 26 35 26 55C26 67 32 76 41 82V96H79V82C88 76 94 67 94 55C94 35 81 20 60 20Z" fill="url(#${u}s)" stroke="#ecfccb" stroke-width="2" stroke-linejoin="round"/>
     <path d="M44 26L34 15L49 22M76 26L86 15L71 22" fill="#a3e635" stroke="#ecfccb" stroke-width="1.2" stroke-linejoin="round"/>
     <g class="aa-svg-pulse">
      <polygon points="38,52 54,57 46,66 37,60" fill="#052e16" stroke="#bef264" stroke-width="1.2"/>
      <polygon points="82,52 66,57 74,66 83,60" fill="#052e16" stroke="#bef264" stroke-width="1.2"/>
      <circle cx="46" cy="58.5" r="2.6" fill="#ecfccb"/>
      <circle cx="74" cy="58.5" r="2.6" fill="#ecfccb"/>
     </g>
     <polygon points="60,65 55,75 65,75" fill="#052e16"/>
     <path d="M49 84V96M56 84V96M64 84V96M71 84V96" stroke="#052e16" stroke-width="2.4" stroke-linecap="round"/>
    </g>
   </svg>`;

  case "colosseum":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe4e6"/><stop offset="45%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></linearGradient>
     <linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="60%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
    </defs>
    <g class="aa-svg-spin-rev">
     <circle cx="60" cy="60" r="49" fill="none" stroke="#fb7185" stroke-width="1.5" stroke-dasharray="8 5" opacity="0.65"/>
    </g>
    <g class="aa-svg-float">
     <g stroke="#fff1f2" stroke-width="1.1" stroke-linejoin="round">
      <polygon points="24,22 33,22 87,80 79,86" fill="url(#${u}w)"/>
      <polygon points="96,22 87,22 33,80 41,86" fill="url(#${u}w)"/>
      <path d="M77 88L92 75M85 83L95 94M43 88L28 75M35 83L25 94" stroke="#fbbf24" stroke-width="3.4" stroke-linecap="round"/>
     </g>
     <g class="aa-svg-pulse">
      <path d="M60 19C45 42 36 55 36 71A24 24 0 0 0 84 71C84 55 75 42 60 19Z" fill="url(#${u}b)" stroke="#ffe4e6" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M60 32C52 47 47 56 47 68A13 13 0 0 0 73 68C73 56 68 47 60 32Z" fill="#fff1f2" fill-opacity="0.16"/>
      <polygon points="60,54 67,67 60,80 53,67" fill="#ffe4e6" opacity="0.88"/>
     </g>
    </g>
   </svg>`;

  case "mirror":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>
     <linearGradient id="${u}gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="38%" stop-color="#60a5fa"/><stop offset="68%" stop-color="#1e293b"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>
     <clipPath id="${u}cl"><ellipse cx="60" cy="56" rx="28" ry="37"/></clipPath>
    </defs>
    <g class="aa-svg-spin">
     <polygon points="60,8 106,60 60,112 14,60" fill="none" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.62"/>
    </g>
    <g class="aa-svg-float">
     <ellipse cx="60" cy="56" rx="33" ry="42" fill="url(#${u}fr)" fill-opacity="0.2" stroke="url(#${u}fr)" stroke-width="3"/>
     <ellipse cx="60" cy="56" rx="28" ry="37" fill="url(#${u}gl)" stroke="#f8fafc" stroke-width="1.4"/>
     <g clip-path="url(#${u}cl)">
      <path d="M35 32L76 86M48 22L85 70" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.34"/>
      <rect class="aa-svg-glint" x="0" y="-10" width="24" height="140" fill="#ffffff" opacity="0"/>
     </g>
     <polygon class="aa-svg-pulse" points="60,12 65,18 60,24 55,18" fill="#ffffff"/>
     <path d="M44 102H76M60 98V106" stroke="url(#${u}fr)" stroke-width="3.2" stroke-linecap="round"/>
    </g>
   </svg>`;

  case "forge":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#dc2626"/><stop offset="48%" stop-color="#fb923c"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
     <linearGradient id="${u}an" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fed7aa"/><stop offset="48%" stop-color="#9a3412"/><stop offset="100%" stop-color="#431407"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <circle cx="60" cy="60" r="50" fill="none" stroke="#fb923c" stroke-width="1.4" stroke-dasharray="10 6" opacity="0.64"/>
    </g>
    <g class="aa-svg-flicker">
     <path d="M60 12C68 28 54 36 62 50C70 42 75 33 75 33C89 45 92 64 81 80C72 93 48 93 39 80C28 64 33 44 48 30C47 40 53 45 53 45C48 31 52 21 60 12Z" fill="url(#${u}fl)" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>
     <path d="M60 32C65 44 58 50 62 59C68 54 71 49 71 49C77 57 76 68 69 75C63 81 55 81 50 75C44 68 46 56 54 47C53 53 56 56 56 56C54 47 56 39 60 32Z" fill="#fffbeb" opacity="0.86"/>
    </g>
    <g class="aa-svg-float">
     <path d="M24 72H82L98 64V76C98 83 89 87 77 87H70L76 99V104H44V99L50 87H42C31 87 24 83 24 75V72Z" fill="url(#${u}an)" stroke="#fed7aa" stroke-width="2" stroke-linejoin="round"/>
     <path d="M36 77H76" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
    </g>
   </svg>`;

  case "eclipse":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <radialGradient id="${u}su" cx="38%" cy="38%" r="65%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/></radialGradient>
     <linearGradient id="${u}mo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ede9fe"/><stop offset="52%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#312e81"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <path d="M60 6L64 20H56ZM60 114L64 100H56ZM6 60L20 56V64ZM114 60L100 56V64ZM22 22L33 28L28 33ZM98 98L87 92L92 87ZM98 22L92 33L87 28ZM22 98L28 87L33 92Z" fill="#fde047" opacity="0.82"/>
     <circle cx="60" cy="60" r="46" fill="none" stroke="#c4b5fd" stroke-width="1.2" stroke-dasharray="5 7" opacity="0.62"/>
    </g>
    <g class="aa-svg-float">
     <circle cx="51" cy="60" r="27" fill="url(#${u}su)" stroke="#fffbeb" stroke-width="1.8"/>
     <path d="M77 33A27 27 0 1 0 77 87A21 21 0 1 1 77 33Z" fill="url(#${u}mo)" stroke="#ede9fe" stroke-width="1.8" stroke-linejoin="round"/>
     <polygon class="aa-svg-pulse" points="86,44 88.5,50 94.5,52.5 88.5,55 86,61 83.5,55 77.5,52.5 83.5,50" fill="#fffbeb"/>
    </g>
   </svg>`;

  case "pantheon":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="46%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <circle cx="60" cy="60" r="50" fill="none" stroke="#fde047" stroke-width="1.4" stroke-dasharray="8 6" opacity="0.68"/>
     <path d="M60 8V18M60 102V112M18 32L26 37M94 83L102 88M102 32L94 37M26 83L18 88" stroke="#fef08a" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
    </g>
    <g class="aa-svg-float">
     <path d="M22 82L15 41L38 56L60 24L82 56L105 41L98 82Z" fill="url(#${u}cr)" stroke="#fffbeb" stroke-width="2.2" stroke-linejoin="round"/>
     <rect x="22" y="84" width="76" height="10" rx="3" fill="url(#${u}cr)" stroke="#fffbeb" stroke-width="1.6"/>
     <g class="aa-svg-pulse">
      <polygon points="60,46 67,58 60,70 53,58" fill="#fffbeb" stroke="#d97706" stroke-width="1.3"/>
      <circle cx="38" cy="66" r="3.4" fill="#fffbeb"/>
      <circle cx="82" cy="66" r="3.4" fill="#fffbeb"/>
      <circle cx="60" cy="22" r="3.8" fill="#fffbeb"/>
     </g>
    </g>
   </svg>`;

  case "astral":
   return `<svg class="aa-emblem-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="${u}as" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="28%" stop-color="#38bdf8"/><stop offset="56%" stop-color="#e879f9"/><stop offset="82%" stop-color="#fb7185"/><stop offset="100%" stop-color="#fde047"/></linearGradient>
    </defs>
    <g class="aa-svg-spin">
     <ellipse cx="60" cy="60" rx="49" ry="22" transform="rotate(-32 60 60)" fill="none" stroke="#e879f9" stroke-width="1.6" opacity="0.76"/>
     <circle cx="101" cy="35" r="3.2" fill="#38bdf8"/>
     <circle cx="19" cy="85" r="3.2" fill="#fde047"/>
    </g>
    <g class="aa-svg-spin-rev">
     <ellipse cx="60" cy="60" rx="49" ry="22" transform="rotate(32 60 60)" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity="0.76"/>
     <circle cx="19" cy="35" r="3" fill="#34d399"/>
     <circle cx="101" cy="85" r="3" fill="#fb7185"/>
    </g>
    <g class="aa-svg-pulse">
     <polygon points="60,14 70,48 104,60 70,72 60,106 50,72 16,60 50,48" fill="url(#${u}as)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
     <polygon points="60,34 66,54 86,60 66,66 60,86 54,66 34,60 54,54" fill="#ffffff" fill-opacity="0.34"/>
     <circle cx="60" cy="60" r="6.5" fill="#ffffff"/>
    </g>
   </svg>`;

  default:
   return fallbackIcon || "";
 }
}

function buildArenaIntroParticles(theme, pScale, reduce) {
 if (reduce || pScale <= 0) return "";
 const count = Math.max(0, Math.round((theme.count || 22) * pScale));
 const kind = theme.particles || "dust";
 let html = "";
 for (let i = 0; i < count; i++) {
  const frac = (i + 0.5) / Math.max(1, count);
  const x = (5 + frac * 90 + (((i * 17) % 7) - 3) * 1.4).toFixed(1);
  let y, dx, dy, sz, dur, del, rot;
  if (kind === "sparks") {
   y = (56 + ((i * 23) % 42)).toFixed(1);
   dx = ((((i * 13) % 9) - 4) * 18).toFixed(1);
   dy = (-110 - (i % 5) * 32).toFixed(1);
   sz = (2.8 + (i % 4) * 1.4).toFixed(1);
   dur = (1050 + (i % 5) * 190) + "ms";
   del = (i * 34) + "ms";
   rot = ((((i % 5) - 2) * 16)) + "deg";
  } else if (kind === "snow") {
   y = (4 + ((i * 19) % 52)).toFixed(1);
   dx = ((((i % 5) - 2) * 26) + 18).toFixed(1);
   dy = (85 + (i % 4) * 26).toFixed(1);
   sz = (3.6 + (i % 4) * 1.8).toFixed(1);
   dur = (1450 + (i % 4) * 220) + "ms";
   del = (i * 38) + "ms";
   rot = ((i * 45) % 360) + "deg";
  } else if (kind === "petals") {
   y = (8 + ((i * 21) % 60)).toFixed(1);
   dx = (36 + (i % 5) * 22).toFixed(1);
   dy = (58 + (i % 4) * 26).toFixed(1);
   sz = (7 + (i % 4) * 2).toFixed(1);
   dur = (1500 + (i % 4) * 210) + "ms";
   del = (i * 42) + "ms";
   rot = ((i * 55) % 360) + "deg";
  } else if (kind === "bubbles") {
   y = (46 + ((i * 27) % 48)).toFixed(1);
   dx = ((((i % 5) - 2) * 12)).toFixed(1);
   dy = (-78 - (i % 4) * 26).toFixed(1);
   sz = (6 + (i % 5) * 2.6).toFixed(1);
   dur = (1400 + (i % 4) * 230) + "ms";
   del = (i * 45) + "ms";
   rot = "0deg";
  } else if (kind === "shards") {
   y = (16 + ((i * 29) % 68)).toFixed(1);
   dx = ((((i % 7) - 3) * 24)).toFixed(1);
   dy = (-32 - (i % 4) * 22).toFixed(1);
   sz = (5 + (i % 4) * 2.2).toFixed(1);
   dur = (1350 + (i % 4) * 210) + "ms";
   del = (i * 40) + "ms";
   rot = ((i * 37) % 360) + "deg";
  } else if (kind === "stars") {
   y = (10 + ((i * 31) % 78)).toFixed(1);
   dx = ((((i % 5) - 2) * 10)).toFixed(1);
   dy = (-20 - (i % 4) * 14).toFixed(1);
   sz = (6 + (i % 4) * 2.5).toFixed(1);
   dur = (1380 + (i % 4) * 220) + "ms";
   del = (i * 36) + "ms";
   rot = ((i * 30) % 90) + "deg";
  } else if (kind === "feathers") {
   y = (42 + ((i * 23) % 48)).toFixed(1);
   dx = ((((i % 5) - 2) * 22)).toFixed(1);
   dy = (-84 - (i % 4) * 24).toFixed(1);
   sz = (7 + (i % 4) * 2.2).toFixed(1);
   dur = (1500 + (i % 4) * 200) + "ms";
   del = (i * 44) + "ms";
   rot = ((((i % 5) - 2) * 20)) + "deg";
  } else {
   y = (18 + ((i * 29) % 68)).toFixed(1);
   dx = ((((i % 5) - 2) * 20)).toFixed(1);
   dy = (-48 - (i % 4) * 22).toFixed(1);
   sz = (3.4 + (i % 4) * 1.6).toFixed(1);
   dur = (1420 + (i % 4) * 220) + "ms";
   del = (i * 40) + "ms";
   rot = "0deg";
  }
  const alt = i % 3 === 0 ? " is-alt" : "";
  html += `<span class="aa-mote aa-p-${kind}${alt}" style="--x:${x}%;--y:${y}%;--dx:${dx}px;--dy:${dy}px;--sz:${sz}px;--del:${del};--dur:${dur};--rot:${rot}"></span>`;
 }
 return html;
}

async function announceArenaIntro(arena, myGame) {
 const el = $("arena-announce");
 if (!el || !arena) return;
 const reduce = SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches;
 const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
 const arenaId = arena.id || "classic";
 const theme = ARENA_INTRO_THEMES[arenaId] || ARENA_INTRO_THEMES.classic;
 const motesHtml = buildArenaIntroParticles(theme, pScale, reduce);
 const emblemHtml = buildArenaIntroEmblem(arenaId, arena.icon || "");

 el.className = `aa-arena-${arenaId}${reduce ? " aa-reduced" : ""}`;
 el.style.setProperty("--aa-c", theme.c1 || arena.col || "#e8be6b");
 el.style.setProperty("--aa-c2", theme.c2 || "#3fa796");
 el.style.setProperty("--aa-c3", theme.c3 || "#fffbeb");
 el.style.setProperty("--aa-bg", theme.bg || arena.bg || ARENA_INTRO_THEMES.classic.bg);
 el.style.setProperty("--aa-mist", theme.mist || ARENA_INTRO_THEMES.classic.mist);
 el.style.background = "";
 el.style.color = theme.c1 || arena.col || "#e8be6b";

 el.innerHTML = `
  <div class="aa-bg" aria-hidden="true"></div>
  <div class="aa-fog" aria-hidden="true"></div>
  <div class="aa-rays" aria-hidden="true"></div>
  <div class="aa-aura" aria-hidden="true"></div>
  <div class="aa-particles" aria-hidden="true">${motesHtml}</div>
  <div class="aa-vignette" aria-hidden="true"></div>
  <div class="aa-stage">
   <div class="aa-emblem-wrap">
    <span class="aa-crest-glow" aria-hidden="true"></span>
    <span class="aa-halo-outer" aria-hidden="true"></span>
    <span class="aa-halo-inner" aria-hidden="true"></span>
    <span class="aa-shock" aria-hidden="true"></span>
    <span class="aa-shock s2" aria-hidden="true"></span>
    <div class="aa-ico">${emblemHtml}</div>
   </div>
   <div class="aa-title-wrap">
    <div class="aa-title">${arena.name}</div>
    <span class="aa-title-sheen" aria-hidden="true"></span>
   </div>
   <div class="aa-title-bar" aria-hidden="true"></div>
  </div>
 `;

 el.style.display = "flex";
 snd(theme.snd || "swap");

 void el.offsetWidth;
 el.classList.add("is-in");

 const holdMs = reduce ? 980 : 1720;
 const exitMs = reduce ? 260 : 430;
 await sl(holdMs);
 if (myGame !== gameId) return;
 el.classList.add("is-exit");
 await sl(exitMs);
 if (myGame !== gameId) return;
 if (myGame === gameId) {
  el.className = "";
  el.innerHTML = "";
  el.style.display = "none";
 }
}

function orb(x, y, col) {
 const elA = $("p" + x), elB = $("p" + y);
 if (!elA || !elB) return Promise.resolve();
 const A = elA.getBoundingClientRect(), B = elB.getBoundingClientRect();
 const o = document.createElement("div");
 o.className = "pt";
 o.style.cssText = `width:24px;height:24px;border-radius:50%;background:radial-gradient(${col},transparent 70%);box-shadow:0 0 22px ${col};left:${A.left + A.width / 2 - 12}px;top:${A.top + A.height / 2 - 12}px`;
 document.body.appendChild(o);
 if (!o.animate) { o.remove(); return sl(300); }
 return o.animate([
 { transform: "scale(.5)" },
 { transform: `translate(${B.left - A.left}px,${B.top - A.top}px) scale(1.4)` }
 ], { duration: 400, easing: "ease-in" }).finished.then(() => o.remove()).catch(() => o.remove());
}

function ultFx(type, opts = {}) {
 const data = ULT_DATA[type];
 if (!data) return Promise.resolve();
 const isReactive = !!opts.reactive;
 const actorIdx = Number.isInteger(opts.actorIdx) ? opts.actorIdx : -1;
 const reduce = SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches;
 const allowShake = !reduce && SETTINGS.shake !== false;
 const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
 const sparkCount = reduce ? 0 : Math.max(0, Math.round((isReactive ? 14 : 12) * pScale));

 const d = document.createElement("div");
 const kindCls = isReactive ? "ult-reactive" : `ult-kind-${data.kind || "arcane"}`;
 d.className = `ult-ov ${kindCls}${reduce ? " ult-reduced" : ""}${allowShake && (isReactive || data.kind === "strike") ? " ult-impact" : ""}`;
 d.style.setProperty("--ult-c", data.col || "#fbbf24");
 d.style.setProperty("--ult-c2", data.col2 || "#fef9c3");
 d.style.setProperty("--ult-bg", data.bg || "rgba(251, 191, 36, 0.36)");

 let sparksHtml = "";
 for (let k = 0; k < sparkCount; k++) {
  const ang = (Math.PI * 2 * k) / sparkCount + (k % 2 ? 0.22 : -0.18);
  const dist = (isReactive ? 92 : 82) + (k % 3) * 24;
  const dx = Math.cos(ang) * dist;
  const dy = Math.sin(ang) * dist;
  const sz = (3.4 + (k % 3) * 1.6).toFixed(1);
  const del = (45 + k * 20) + "ms";
  sparksHtml += `<i class="ult-spark" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--sz:${sz}px;--del:${del}"></i>`;
 }

 d.innerHTML = `
  <div class="ult-backdrop" aria-hidden="true"></div>
  ${isReactive ? `<div class="ult-intercept-flash" aria-hidden="true"></div><div class="ult-shield-wave" aria-hidden="true"></div>` : ""}
  <div class="ult-stage">
   <div class="ult-emblem-box">
    <span class="ult-halo" aria-hidden="true"></span>
    <span class="ult-ring" aria-hidden="true"></span>
    <div class="ult-ico">
     ${iconFor({t:type, r:CODEX_ENTRIES.find(entry=>entry.t===type)?.r ?? 4})}
     <span class="ult-sheen" aria-hidden="true"></span>
    </div>
    <div class="ult-sparks" aria-hidden="true">${sparksHtml}</div>
   </div>
   <b class="ult-title">${data.name}</b>
  </div>
 `;

 if ("smwiecΣΛΠΞΥ".includes(type)) snd("cardMotif",{card:{t:type}});
 else if (type==="f") snd("anvil");
 else if (type==="Ψ") snd("wind");
 else snd(data.s);
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 layer.appendChild(d);
 if (window.MatchCleanup) MatchCleanup.trackVfx(d);

 // Підсвічуємо плашку власника спецкарти та даємо кільцеву хвилю
 if (actorIdx >= 0 && !reduce) {
  const sc = seatC(actorIdx);
  if (sc) ring(sc.x, sc.y, data.col || "#fbbf24", isReactive ? 156 : 124);
  const seatEl = $("p" + actorIdx);
  if (seatEl && seatEl.animate) {
   seatEl.animate([
    { filter: "brightness(1) drop-shadow(0 0 0px transparent)" },
    { filter: `brightness(1.38) drop-shadow(0 0 22px ${data.col || "#fbbf24"})`, offset: 0.28 },
    { filter: "brightness(1) drop-shadow(0 0 0px transparent)" }
   ], { duration: isReactive ? 520 : 460, easing: "ease-out" });
  }
 }

 const totalMs = reduce ? 480 : (isReactive ? 960 : 1080);
 d.style.setProperty("--ult-dur", totalMs + "ms");
 void d.offsetWidth;
 d.classList.add("is-active");

 return new Promise(resolve => {
  let done = false;
  const finish = () => {
   if (done) return;
   done = true;
   if (window.MatchCleanup) MatchCleanup.untrackVfx(d);
   d.remove();
   resolve();
  };
  const exitAt = Math.max(240, totalMs - 220);
  const tExit = () => { if (d.isConnected) d.classList.add("is-exit"); };

   MatchCleanup.setTimeout(tExit, exitAt);
   MatchCleanup.setTimeout(finish, totalMs);
 });
}

function _vfxTrack(el) {
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 layer.appendChild(el);
 if (window.MatchCleanup) MatchCleanup.trackVfx(el);
 return el;
}

function _vfxDrop(el) {
 if (!el) return;
 if (window.MatchCleanup) MatchCleanup.untrackVfx(el);
 el.remove();
}

async function hephaestusForgeFx(act, def, onStrike) {
 const myGame = gameId;
 const a = seatC(act), d = seatC(def);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const u = "hf" + (++_aaUid);

 // Вогняна аура на портреті нападника («Розжарена зброя +25%»)
 const aura = _vfxTrack(document.createElement("div"));
 aura.style.cssText = `position:fixed;left:${a.x}px;top:${a.y}px;width:116px;height:116px;margin:-58px 0 0 -58px;border-radius:50%;pointer-events:none;z-index:70;border:2px solid #fb923c;background:radial-gradient(circle, rgba(251,146,60,0.42) 0%, rgba(239,68,68,0.18) 55%, transparent 75%);box-shadow:0 0 26px #fb923c, inset 0 0 18px #fde047;opacity:0;will-change:transform,opacity;`;

 if (reduce) {
  if (onStrike) onStrike();
  _vfxDrop(aura);
  return;
 }

 if (aura.animate) {
  aura.animate([
   { opacity: 0, transform: "scale(0.65) rotate(0deg)" },
   { opacity: 0.95, transform: "scale(1.12) rotate(45deg)", offset: 0.35 },
   { opacity: 0, transform: "scale(1.32) rotate(90deg)" }
  ], { duration: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).finished.then(() => _vfxDrop(aura)).catch(() => _vfxDrop(aura));
 } else {
  _vfxDrop(aura);
 }

 // Молот і ковадло Гефеста над ціллю
 const hammer = _vfxTrack(document.createElement("div"));
 hammer.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:128px;height:128px;margin:-64px 0 0 -64px;pointer-events:none;z-index:74;opacity:0;will-change:transform,opacity;`;
 hammer.innerHTML = `<svg viewBox="0 0 120 120" width="128" height="128" style="overflow:visible;display:block"><defs><linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fb923c"/><stop offset="100%" stop-color="#991b1b"/></linearGradient><linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient></defs><g transform="rotate(-24 60 60)"><rect x="26" y="18" width="68" height="34" rx="6" fill="url(#${u}m)" stroke="#fef08a" stroke-width="2.2"/><path d="M32 24H88M32 46H88" stroke="#fffbeb" stroke-width="1.3" opacity="0.6"/><rect x="54" y="52" width="12" height="54" rx="4" fill="url(#${u}h)" stroke="#fed7aa" stroke-width="1.5"/></g></svg>`;

 if (hammer.animate) {
  await hammer.animate([
   { opacity: 0, transform: "translate3d(26px, -96px, 0) scale(0.85) rotate(18deg)" },
   { opacity: 1, transform: "translate3d(14px, -74px, 0) scale(1.12) rotate(26deg)", offset: 0.42 },
   { opacity: 1, transform: "translate3d(0, 6px, 0) scale(1.04) rotate(-32deg)", offset: 0.72 },
   { opacity: 0, transform: "translate3d(-6px, 14px, 0) scale(0.88) rotate(-38deg)" }
  ], { duration: 480, easing: "cubic-bezier(0.22, 0.9, 0.3, 1)" }).finished.catch(() => {});
  if (myGame !== gameId) return;
 }

 snd("anvil");
 shock(d.x, d.y, "#fb923c", 170);
 ring(d.x, d.y, "#ef4444", 132);
 sparkBurst(d.x, d.y, ["#fef08a", "#fb923c", "#ef4444", "#fffbeb"], 24, 155);
 shake($("p" + def));
 if (onStrike) onStrike();

 _vfxDrop(hammer);
 await sl(220);
}

async function thunderboltFx(act, def, onStrike, willStun) {
 const myGame = gameId;
 const d = seatC(def);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const u = "tb" + (++_aaUid);

 if (reduce) {
  if (onStrike) onStrike();
  return;
 }

 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
 svg.style.cssText = "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:75;will-change:opacity;";
 const x0 = d.x + 28, y0 = 0;
 const pts = [
  `${x0},${y0}`,
  `${d.x - 18},${d.y * 0.24}`,
  `${d.x + 24},${d.y * 0.46}`,
  `${d.x - 20},${d.y * 0.70}`,
  `${d.x + 10},${d.y * 0.86}`,
  `${d.x},${d.y}`
 ].join(" ");
 const br1 = `${d.x + 24},${d.y * 0.46} ${d.x + 62},${d.y * 0.62} ${d.x + 48},${d.y * 0.78}`;
 const br2 = `${d.x - 20},${d.y * 0.70} ${d.x - 58},${d.y * 0.82}`;
 svg.innerHTML = `<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#facc15"/></linearGradient></defs><polyline points="${pts}" fill="none" stroke="#facc15" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/><polyline points="${pts}" fill="none" stroke="url(#${u}g)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${br1}" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/><polyline points="${br2}" fill="none" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
 _vfxTrack(svg);

 const flash = _vfxTrack(document.createElement("div"));
 flash.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;pointer-events:none;z-index:76;background:radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(254,240,138,0.72) 38%, transparent 74%);opacity:0;will-change:transform,opacity;`;

 if (flash.animate) {
  flash.animate([
   { opacity: 0, transform: "scale(0.35)" },
   { opacity: 1, transform: "scale(1.28)", offset: 0.22 },
   { opacity: 0, transform: "scale(1.6)" }
  ], { duration: 360, easing: "ease-out" }).finished.then(() => _vfxDrop(flash)).catch(() => _vfxDrop(flash));
 } else {
  _vfxDrop(flash);
 }

 shock(d.x, d.y, "#facc15", 165);
 ring(d.x, d.y, "#fef08a", 128);
 sparkBurst(d.x, d.y, ["#ffffff", "#fef08a", "#facc15", "#38bdf8"], 22, 165);
 shake($("p" + def));
 if (onStrike) onStrike();
 dizzy(def);

 // Якщо ми атакуємо першими, карта суперника на столі розлітається на уламки з розрядами блискавки
 const oppSlot = typeof T !== "undefined" && T[def] && T[def].e;
 if (willStun && oppSlot && oppSlot.isConnected) {
  const r = oppSlot.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  snd("shatter");
  shock(cx, cy, "#facc15", 110);
  sparkBurst(cx, cy, ["#ffffff", "#fef08a", "#facc15"], 16, 130);
  const clips = [
   "polygon(0 0, 54% 0, 44% 52%, 0 48%)",
   "polygon(54% 0, 100% 0, 100% 54%, 44% 52%)",
   "polygon(0 48%, 44% 52%, 52% 100%, 0 100%)",
   "polygon(44% 52%, 100% 54%, 100% 100%, 52% 100%)"
  ];
  const dirs = [
   [-46, -42, -26],
   [48, -38, 28],
   [-42, 46, -22],
   [46, 44, 24]
  ];
  oppSlot.style.opacity = "0";
  clips.forEach((cp, idx) => {
   const sh = _vfxTrack(document.createElement("div"));
   sh.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:10px;pointer-events:none;z-index:76;clip-path:${cp};background:linear-gradient(135deg, rgba(254,240,138,0.88), rgba(30,41,59,0.92) 45%, rgba(250,204,21,0.75));border:1.5px solid #fef08a;box-shadow:0 0 16px #facc15;will-change:transform,opacity;`;
   const [dx, dy, rot] = dirs[idx];
   if (sh.animate) {
    sh.animate([
     { opacity: 1, transform: "translate3d(0,0,0) rotate(0deg) scale(1)" },
     { opacity: 0.92, transform: `translate3d(${dx * 0.45}px, ${dy * 0.45}px, 0) rotate(${rot * 0.5}deg) scale(1.04)`, offset: 0.35 },
     { opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg) scale(0.42)` }
    ], { duration: 480, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).finished.then(() => _vfxDrop(sh)).catch(() => _vfxDrop(sh));
   } else {
    _vfxDrop(sh);
   }
  });
 }

 if (svg.animate) {
  await svg.animate([
   { opacity: 1 },
   { opacity: 0.85, offset: 0.45 },
   { opacity: 0 }
  ], { duration: 360, easing: "ease-out" }).finished.catch(() => {});
  if (myGame !== gameId) return;
 }
 _vfxDrop(svg);
}

async function thanatosReapFx(act, def, isExecute, onStrike) {
 const myGame = gameId;
 const a = seatC(act), d = seatC(def);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const u = "th" + (++_aaUid);

 if (reduce) {
  if (onStrike) onStrike();
  return;
 }

 const mkSlash = (rotDeg) => {
  const s = _vfxTrack(document.createElement("div"));
  s.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:210px;height:68px;margin:-34px 0 0 -105px;pointer-events:none;z-index:75;opacity:0;transform:rotate(${rotDeg}deg);will-change:transform,opacity;`;
  s.innerHTML = `<svg viewBox="0 0 210 68" width="210" height="68" style="overflow:visible;display:block"><defs><linearGradient id="${u}${rotDeg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#09050d" stop-opacity="0"/><stop offset="30%" stop-color="#881337" stop-opacity="0.9"/><stop offset="56%" stop-color="#f43f5e"/><stop offset="82%" stop-color="#fff1f2"/><stop offset="100%" stop-color="#f43f5e" stop-opacity="0"/></linearGradient></defs><path d="M 8 44 Q 105 4 202 36 Q 112 24 8 44 Z" fill="url(#${u}${rotDeg})"/><path d="M 18 40 Q 105 12 194 34" fill="none" stroke="#ffe4e6" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  return s;
 };

 const s1 = mkSlash(-34);
 snd("slice");
 if (s1.animate) {
  await s1.animate([
   { opacity: 0, transform: "rotate(-34deg) translate3d(-44px, 0, 0) scaleX(0.4)" },
   { opacity: 1, transform: "rotate(-34deg) translate3d(4px, 0, 0) scaleX(1.12)", offset: 0.42 },
   { opacity: 0, transform: "rotate(-34deg) translate3d(28px, 0, 0) scaleX(1.24)" }
  ], { duration: 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).finished.catch(() => {});
  if (myGame !== gameId) return;
 }
 _vfxDrop(s1);

 if (isExecute) {
  const s2 = mkSlash(34);
  snd("slice");
  if (s2.animate) {
   await s2.animate([
    { opacity: 0, transform: "rotate(34deg) translate3d(44px, 0, 0) scaleX(0.4)" },
    { opacity: 1, transform: "rotate(34deg) translate3d(-4px, 0, 0) scaleX(1.15)", offset: 0.42 },
    { opacity: 0, transform: "rotate(34deg) translate3d(-28px, 0, 0) scaleX(1.25)" }
   ], { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  _vfxDrop(s2);
  shock(d.x, d.y, "#f43f5e", 190);
  ring(d.x, d.y, "#881337", 145);
  sparkBurst(d.x, d.y, ["#f43f5e", "#881337", "#1e1b4b", "#ffe4e6"], 28, 170);
 } else {
  shock(d.x, d.y, "#f43f5e", 140);
  sparkBurst(d.x, d.y, ["#f43f5e", "#881337", "#fecdd3"], 18, 135);
 }

 shake($("p" + def));
 if (onStrike) onStrike();

 if (isExecute) {
  const soul = _vfxTrack(document.createElement("div"));
  soul.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;z-index:76;background:radial-gradient(circle at 35% 35%, #fff1f2, #f43f5e 48%, #4c0519 100%);box-shadow:0 0 22px #f43f5e, 0 0 36px #881337;will-change:transform,opacity;`;
  if (soul.animate) {
   await soul.animate([
    { opacity: 0.95, transform: "translate3d(0,0,0) scale(0.7)" },
    { opacity: 1, transform: `translate3d(${(a.x - d.x) * 0.5}px, ${(a.y - d.y) * 0.5 - 48}px, 0) scale(1.3)`, offset: 0.5 },
    { opacity: 0.2, transform: `translate3d(${a.x - d.x}px, ${a.y - d.y}px, 0) scale(0.55)` }
   ], { duration: 420, easing: "ease-in-out" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  _vfxDrop(soul);
  ring(a.x, a.y, "#f43f5e", 96);
 }
}

async function aegisCounterFx(def, act, hasAttacked, onCounter) {
 const myGame = gameId;
 const d = seatC(def), a = seatC(act);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const u = "ag" + (++_aaUid);

 if (reduce) {
  if (hasAttacked && onCounter) onCounter();
  return;
 }

 const dome = _vfxTrack(document.createElement("div"));
 dome.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:136px;height:136px;margin:-68px 0 0 -68px;pointer-events:none;z-index:75;opacity:0;will-change:transform,opacity;`;
 dome.innerHTML = `<svg viewBox="0 0 120 120" width="136" height="136" style="overflow:visible;display:block"><defs><radialGradient id="${u}d" cx="50%" cy="42%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="68%" stop-color="#0284c7" stop-opacity="0.42"/><stop offset="100%" stop-color="#fde047" stop-opacity="0.65"/></radialGradient></defs><path d="M60 10L100 28V58C100 84 82 103 60 112C38 103 20 84 20 58V28L60 10Z" fill="url(#${u}d)" stroke="#fde047" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 20L90 34V58C90 78 76 93 60 100C44 93 30 78 30 58V34L60 20Z" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="6 4"/><circle cx="60" cy="58" r="11" fill="#fde047" fill-opacity="0.35" stroke="#fffbeb" stroke-width="1.6"/></svg>`;

 snd("shield");
 ring(d.x, d.y, hasAttacked ? "#38bdf8" : "#fde047", 136);

 if (hasAttacked) {
  if (dome.animate) {
   await dome.animate([
    { opacity: 0, transform: "scale(0.55)" },
    { opacity: 1, transform: "scale(1.08)", offset: 0.45 },
    { opacity: 0.92, transform: "scale(1)" }
   ], { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  shock(d.x, d.y, "#7dd3fc", 140);

  // Сфокусований промінь відплати від центру щита в нападника
  const dx = a.x - d.x, dy = a.y - d.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const beam = _vfxTrack(document.createElement("div"));
  beam.style.cssText = `position:fixed;left:${d.x}px;top:${d.y}px;width:${dist}px;height:10px;margin-top:-5px;transform-origin:0 50%;transform:rotate(${ang}deg) scaleX(0);border-radius:999px;pointer-events:none;z-index:76;background:linear-gradient(90deg, #fde047, #38bdf8 55%, #ffffff);box-shadow:0 0 18px #38bdf8, 0 0 28px #fde047;opacity:0;will-change:transform,opacity;`;
  if (beam.animate) {
   await beam.animate([
    { opacity: 0.95, transform: `rotate(${ang}deg) scaleX(0.08)` },
    { opacity: 1, transform: `rotate(${ang}deg) scaleX(1)`, offset: 0.55 },
    { opacity: 0, transform: `rotate(${ang}deg) scaleX(1)` }
   ], { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  _vfxDrop(beam);

  sparkBurst(a.x, a.y, ["#38bdf8", "#fde047", "#ffffff"], 18, 140);
  shock(a.x, a.y, "#38bdf8", 130);
  if (onCounter) onCounter();
  if (dome.animate) {
   await dome.animate([{ opacity: 0.9, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.16)" }], { duration: 180, easing: "ease-in" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  _vfxDrop(dome);
 } else {
  // Ворог не атакував — купол м'яко згортається у золоте сяйво зцілення (+6 HP)
  if (dome.animate) {
   await dome.animate([
    { opacity: 0, transform: "scale(0.65)" },
    { opacity: 0.95, transform: "scale(1.06)", offset: 0.4 },
    { opacity: 0, transform: "scale(0.28)" }
   ], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).finished.catch(() => {});
   if (myGame !== gameId) return;
  }
  _vfxDrop(dome);
  burst(def, "#fde047");
  sparkBurst(d.x, d.y, ["#fde047", "#fffbeb", "#38bdf8"], 14, 95);
 }
}

const SAT_JAW_TOP = `<svg viewBox="0 0 200 120" width="100%" height="100%" style="overflow:visible;display:block"><defs><linearGradient id="vFangGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fda4af" stop-opacity="0.9"/><stop offset="35%" stop-color="#f43f5e" stop-opacity="0.6"/><stop offset="100%" stop-color="#881337" stop-opacity="0.85"/></linearGradient><filter id="neonRedGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="glow"/><feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#neonRedGlow)" stroke="#ff2a55" stroke-width="1.8" stroke-linejoin="round"><path d="M 28 20 C 26 50 32 80 44 110 C 47 75 52 50 56 25 Z" fill="url(#vFangGrad)"/><path d="M 58 24 C 60 48 76 48 78 24 Z" fill="url(#vFangGrad)"/><path d="M 80 23 C 82 50 98 50 100 23 Z" fill="url(#vFangGrad)"/><path d="M 102 23 C 104 50 120 50 122 23 Z" fill="url(#vFangGrad)"/><path d="M 124 24 C 126 48 142 48 144 24 Z" fill="url(#vFangGrad)"/><path d="M 146 25 C 150 50 155 75 158 110 C 170 80 176 50 174 20 Z" fill="url(#vFangGrad)"/><path d="M 44 110 Q 42 125 45 132 Q 47 125 45 112" fill="#ef4444" stroke="#dc2626" stroke-width="1"/><path d="M 158 110 Q 160 128 157 135 Q 155 127 157 112" fill="#ef4444" stroke="#dc2626" stroke-width="1"/></g></svg>`;
const SAT_JAW_BOT = `<svg viewBox="0 0 180 100" width="100%" height="100%" style="overflow:visible;display:block"><g filter="url(#neonRedGlow)" stroke="#ff2a55" stroke-width="1.8" stroke-linejoin="round"><path d="M 26 80 C 30 55 35 35 40 10 C 44 35 48 55 52 80 Z" fill="url(#vFangGrad)"/><path d="M 54 78 C 56 60 70 60 72 78 Z" fill="url(#vFangGrad)"/><path d="M 74 77 C 76 58 88 58 90 77 Z" fill="url(#vFangGrad)"/><path d="M 92 77 C 94 58 106 58 108 77 Z" fill="url(#vFangGrad)"/><path d="M 110 78 C 112 60 126 60 128 78 Z" fill="url(#vFangGrad)"/><path d="M 130 80 C 134 55 138 35 142 10 C 147 35 152 55 156 80 Z" fill="url(#vFangGrad)"/></g></svg>`;

async function satFx(act, def, onBite, onDrain) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), cx = D.x, cy = D.y;
 const wrap = document.createElement("div");
 wrap.className = "vamp-fangs-wrap";
 wrap.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:0;height:0;z-index:75;pointer-events:none`;
 const mk = (html, l, t, w, h, origin) => {
 const e = document.createElement("div");
 e.style.cssText = `position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;opacity:0;transform-origin:${origin};filter:drop-shadow(0 0 10px #ff2a55) drop-shadow(0 0 25px #e11d48)`;
 e.innerHTML = html; wrap.appendChild(e); return e;
 };
 const top = mk(SAT_JAW_TOP, -100, -130, 200, 120, "50% 0%");
 const bot = mk(SAT_JAW_BOT, -90, 25, 180, 100, "50% 100%");
 document.body.appendChild(wrap);
 const vig = document.createElement("div");
 vig.style.cssText = `position:fixed;inset:0;z-index:55;pointer-events:none;opacity:0;background:radial-gradient(circle at ${cx}px ${cy}px, rgba(136,19,55,0) 0, rgba(76,5,25,.35) 26%, rgba(10,0,4,.8) 75%)`;
 document.body.appendChild(vig);
 if (vig.animate) vig.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards", easing: "ease-out" });
 snd("thud");
 await Promise.all([
 an(top, [{ transform: "translateY(-20px) scale(.9)", opacity: 0 }, { transform: "translateY(-55px) scale(1.15)", opacity: .95, filter: "drop-shadow(0 0 14px #ff2a55) drop-shadow(0 0 30px #e11d48) brightness(1.4)" }], 300, { easing: "cubic-bezier(.2,.8,.3,1)" }),
 an(bot, [{ transform: "translateY(20px) scale(.9)", opacity: 0 }, { transform: "translateY(45px) scale(1.15)", opacity: .95, filter: "drop-shadow(0 0 14px #ff2a55) drop-shadow(0 0 30px #e11d48) brightness(1.4)" }], 300, { easing: "cubic-bezier(.2,.8,.3,1)" })
 ]);
 if (myGame !== gameId) return;
 [[-56, -75], [58, -75]].forEach(([dx, dy], k) => {
 const dr = document.createElement("div");
 dr.style.cssText = `position:fixed;left:${cx + dx}px;top:${cy + dy}px;width:6px;height:10px;margin:0 0 0 -3px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#dc2626;box-shadow:0 0 8px #ff2a55;z-index:76;pointer-events:none`;
 document.body.appendChild(dr);
 an(dr, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(46px)", opacity: 0 }], 260 + k * 40, { easing: "ease-in" }).then(() => dr.remove());
 });
 await sl(100);
 if (myGame !== gameId) return;
 await Promise.all([
 an(top, [{ transform: "translateY(-55px) scale(1.15)" }, { transform: "translateY(38px) scale(1)" }], 75, { easing: "cubic-bezier(0.9, 0, 0.15, 1)" }),
 an(bot, [{ transform: "translateY(45px) scale(1.15)" }, { transform: "translateY(-42px) scale(1)" }], 75, { easing: "cubic-bezier(0.9, 0, 0.15, 1)" })
 ]);
 if (myGame !== gameId) return;
 snd("slice"); MatchCleanup.setTimeout(() => snd("slice"), 60);
 onBite();
 shake($("p" + def));
 shock(cx, cy, "#ff2a55", 180);
 ring(cx, cy, "#ff2a55", 110);
 sparkBurst(cx, cy, ["#dc2626", "#ff2a55", "#fda4af", "#7f1d1d"], 20, 150);
 pop(def, "ВАМПІРИЗМ", "#ff2a55");
 await sl(140);
 if (myGame !== gameId) return;
 const dissolve = [top, bot].map(e => an(e, [{ opacity: .95 }, { opacity: 0, filter: "drop-shadow(0 0 30px #881337) blur(10px)" }], 200, { easing: "ease-in" }));
 if (vig.animate) vig.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
 const orbs = [0, 1, 2].map(k => new Promise(res => {
  const off = (k - 1) * 80, d0 = k * 80;
  const o = document.createElement("div");
  o.style.cssText = "position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;z-index:76;pointer-events:none;opacity:0;will-change:transform,opacity;background:radial-gradient(circle at 35% 35%,#fff1f2,#ff2a55 40%,#881337);box-shadow:0 0 16px #ff2a55,0 0 30px #e11d48";
  (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(o);
  if (window.MatchCleanup) MatchCleanup.trackVfx(o);
  const dx = A.x - cx, dy = A.y - cy, nl = Math.hypot(dx, dy) || 1, px = -dy / nl, py = dx / nl;
  const mx = cx + dx / 2 + px * off, my = cy + dy / 2 + py * off - 60, DUR = 520;
  let t0 = null, lastT = 0;
  const step = ts => {
   if (!o.isConnected) { res(); return false; }
   if (t0 === null) t0 = ts + d0;
   const u = (ts - t0) / DUR;
   if (u < 0) return true;
   if (u >= 1) { o.style.willChange = ""; o.remove(); burst(act, "#22c55e"); burst(act, "#ff2a55"); res(); return false; }
   const e = u * u * (3 - 2 * u), iu = 1 - e;
   const x = iu * iu * cx + 2 * iu * e * mx + e * e * A.x, y = iu * iu * cy + 2 * iu * e * my + e * e * A.y;
   o.style.opacity = "1";
   o.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(1 - e * .25).toFixed(2)})`;
   const pScale = window.vfxParticleScale ? vfxParticleScale(false) : 1;
   if (pScale > 0 && ts - lastT > (pScale < 1 ? 44 : 24)) {
    lastT = ts;
    const tr = document.createElement("div");
    tr.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;z-index:75;pointer-events:none;background:radial-gradient(circle,#ff2a55aa,#88133700 70%);box-shadow:0 0 12px #e11d48`;
    (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(tr);
    an(tr, [{ opacity: .9, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], 300).then(() => tr.remove());
   }
   return true;
  };
  if (window.FrameLimiter) FrameLimiter.animate(step);
  else { const f = ts => { if (step(ts) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
 }));
 snd("heal");
 await Promise.all([...dissolve, ...orbs]);
 if (myGame !== gameId) return;
 wrap.remove(); vig.remove();
 onDrain();
 const C = seatC(act);
 sparkBurst(C.x, C.y, ["#22c55e", "#4ade80", "#ff2a55", "#86efac"], 24, 100);
 shock(C.x, C.y, "#4ade80", 140);
}

async function huskadFx(act, def, strike, dmg) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), pl = $("p" + act), pd = $("p" + def);
 const f = Math.min(1.6, 0.7 + dmg * 0.011);
 const fa = (e, fr, o) => e.animate ? e.animate(fr, Object.assign({ fill: "forwards" }, o)).finished.catch(() => {}) : sl(o.duration || 0);
 const mk = css => { const e = document.createElement("div"); e.style.cssText = css; document.body.appendChild(e); return e; };
 snd("thud"); MatchCleanup.setTimeout(() => snd("thud"), 180);
 if (pl && pl.animate) pl.animate([
 { filter: "brightness(1) drop-shadow(0 0 0px #ef4444)" },
 { filter: `brightness(1.35) drop-shadow(0 0 ${14 * f}px #ef4444)`, offset: .3 },
 { filter: `brightness(1.1) drop-shadow(0 0 ${6 * f}px #ef4444)`, offset: .5 },
 { filter: `brightness(1.5) drop-shadow(0 0 ${20 * f}px #ef4444)` }
 ], { duration: 400 });
 [0, 120, 240].forEach(t => MatchCleanup.setTimeout(() => {
 const r = mk(`position:fixed;left:${A.x - 70}px;top:${A.y - 70}px;width:140px;height:140px;border-radius:50%;border:${2 + f}px solid #ef4444;box-shadow:0 0 14px #ef4444, inset 0 0 14px #ef444488;z-index:70;pointer-events:none;opacity:0`);
 fa(r, [{ transform: "scale(2.1)", opacity: 0 }, { transform: "scale(1.5)", opacity: .9, offset: .4 }, { transform: "scale(.55)", opacity: 0 }], { duration: 300, easing: "ease-in" }).then(() => r.remove());
 }, t));
 await sl(400);
 if (myGame !== gameId) return;
 const dx = D.x - A.x, dy = D.y - A.y, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI, th = 8 + 8 * f;
 const beam = mk(`position:fixed;left:${A.x}px;top:${A.y - th / 2}px;width:${len}px;height:${th}px;transform-origin:0 50%;transform:rotate(${ang}deg) scaleX(0);z-index:72;pointer-events:none;border-radius:${th}px;background:linear-gradient(90deg,rgba(239,68,68,0),#ef4444 30%,#fff1f1);box-shadow:0 0 18px #ef4444,0 0 36px #dc2626`);
 snd("whoosh");
 await fa(beam, [{ transform: `rotate(${ang}deg) scaleX(0)` }, { transform: `rotate(${ang}deg) scaleX(1)` }], { duration: 130, easing: "cubic-bezier(.9,0,1,1)" });
 if (myGame !== gameId) return;
 strike();
 snd("shatter"); snd("slice");
 shock(D.x, D.y, "#ef4444", Math.round(130 * f));
 ring(D.x, D.y, "#fecaca", Math.round(90 * f));
 sparkBurst(D.x, D.y, ["#7f1d1d", "#ef4444", "#fecaca"], 10 + Math.round(14 * f), 100 + 60 * f);
 shake(pd);
 if (f > 1.25 && typeof bigImpact === "function") bigImpact(Math.round(12 * f));
 await fa(beam, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
 if (myGame !== gameId) return;
 beam.remove();
 await sl(120);
}

if (!SVG_IC.j) SVG_IC.j = `<svg viewBox="0 0 36 36"><defs><linearGradient id="fangBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#d6d3d1"/><stop offset=".8" stop-color="#57534e"/><stop offset="1" stop-color="#1c1917"/></linearGradient><linearGradient id="fangRoot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#581c87"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient><linearGradient id="fangVenom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><path d="M5 8C7 4 13 3 17 6L10 15C6 13 4 10 5 8Z" fill="url(#fangRoot)" stroke="#c084fc" stroke-width="1"/><path d="M8 10L13 7M6.5 13L11.5 10" stroke="#e9d5ff" stroke-width=".9" stroke-linecap="round"/><path d="M16 5.5C25 10 30.5 19 31 32C22 26.5 14 19.5 9.5 14Z" fill="url(#fangBody)" stroke="#f5f5f4" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 9.5C21 13.5 26.5 21 28.5 29.5" stroke="#ffffff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/><path class="ic-pulse" d="M13 12.5C19 16.5 24 22.5 26.5 28" stroke="url(#fangVenom)" stroke-width="1.6" fill="none" stroke-linecap="round"/><path class="ic-drip" d="M31 32C32.4 33.8 32.8 34.6 31 35.5C29.2 34.6 29.6 33.8 31 32Z" fill="#a855f7" stroke="#f0abfc" stroke-width=".7"/></svg>`;
if (!SVG_IC.l) SVG_IC.l = `<svg viewBox="0 0 36 36"><defs><linearGradient id="cyLock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ccfbf1" stop-opacity=".85"/><stop offset=".5" stop-color="#14b8a6" stop-opacity=".55"/><stop offset="1" stop-color="#0f766e" stop-opacity=".85"/></linearGradient></defs><g class="ic-pulse" stroke="#5eead4" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M2 7l9 7M34 7l-9 7M2 29l9-7M34 29l-9-7" stroke-dasharray="3 2"/></g><path d="M12.5 15v-4a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="#99f6e4" stroke-width="2.4" stroke-linecap="round"/><rect x="9" y="15" width="18" height="14.5" rx="3.5" fill="url(#cyLock)" stroke="#5eead4" stroke-width="1.5"/><g class="ic-pulse"><circle cx="18" cy="20.5" r="2.1" fill="#042f2e" stroke="#99f6e4" stroke-width="1"/><path d="M17 22h2l.6 4.2h-3.2z" fill="#042f2e" stroke="#99f6e4" stroke-width=".8"/></g></svg>`;
SVG_IC.H = `<svg class="ic-wave" viewBox="0 0 36 36"><defs><linearGradient id="dc_H_wv" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="48%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient><linearGradient id="dc_H_cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><path d="M3 26.2C6.8 21.8 10 14.4 17.2 10.2C23.4 6.8 29.4 8.4 30.6 13.6C31.6 17.8 27.6 20 24.4 17.8C21.6 15.8 22.6 12.2 25.4 12C21.2 10.8 16.4 14 15.4 19C14.4 23.2 18.4 26 24.4 25C28.4 24.4 31.2 22 33.2 19.2L33.2 30.2C24.4 33.4 11.4 33.4 3 30.2Z" fill="url(#dc_H_wv)" stroke="#bae6fd" stroke-width="1.35" stroke-linejoin="round"/><path d="M15.4 10.6C20.8 7 27.8 8 30 13.2M9.8 17.2C12.4 13.8 15.8 11.4 20 10.4" fill="none" stroke="url(#dc_H_cr)" stroke-width="1.9" stroke-linecap="round"/><path d="M6.4 28.4C13.6 30.2 22.6 30.2 30 27.8" fill="none" stroke="#38bdf8" stroke-width="1.15" opacity="0.75" stroke-linecap="round"/><g class="ic-spark" fill="#ffffff"><circle cx="29.2" cy="7.6" r="1.55"/><circle cx="32.6" cy="11.4" r="1.25"/><circle cx="24.8" cy="6.2" r="1.1"/><circle cx="8.2" cy="21" r="1.35"/></g></svg>`;
SVG_IC.D = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_D_rk" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#1e293b"/></radialGradient><linearGradient id="dc_D_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M5.6 31.6C9.8 23.2 12.8 17.2 15.8 13M30.4 31.6C26.2 23.2 23.2 17.2 20.2 13" fill="none" stroke="#451a03" stroke-width="4" stroke-linecap="round"/><path d="M5.6 31.6C9.8 23.2 12.8 17.2 15.8 13M30.4 31.6C26.2 23.2 23.2 17.2 20.2 13" fill="none" stroke="url(#dc_D_gd)" stroke-width="2" stroke-linecap="round"/><g class="ic-float"><path d="M10.2 15.8C13.6 21.8 22.4 21.8 25.8 15.8C23.6 22.8 12.4 22.8 10.2 15.8Z" fill="url(#dc_D_gd)" stroke="#fef9c3" stroke-width="1.15" stroke-linejoin="round"/><polygon points="18,6.2 23.6,9.6 23.6,15.6 18,19 12.4,15.6 12.4,9.6" fill="url(#dc_D_rk)" stroke="#e0f2fe" stroke-width="1.25" stroke-linejoin="round"/><path d="M15.2 10.2C16.6 8.8 18.8 8.6 20.4 9.6" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.9"/><circle class="ic-pulse" cx="18" cy="12.6" r="2.2" fill="#38bdf8" fill-opacity="0.55"/></g><g class="ic-spark" stroke="#fde047" stroke-width="1.35" stroke-linecap="round"><path d="M6.4 8.8L9.8 10.6M29.6 8.8L26.2 10.6M18 2.2V4.8"/></g></svg>`;
if (!SVG_IC.A) SVG_IC.A = `<svg viewBox="0 0 36 36"><defs><radialGradient id="tarG" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#52525b"/><stop offset=".45" stop-color="#18181b"/><stop offset="1" stop-color="#09090b"/></radialGradient></defs><g class="ic-smoke" fill="none" stroke="#c084fc" stroke-width="1.5" stroke-linecap="round" opacity=".85"><path d="M11 11C9 8 13 6 11 3"/><path d="M25 12C27 9 23 6 25 3"/><path d="M18 8C16 5 20 3 18 1"/></g><path d="M18 6C13 13 8 18 8 24.5A10 10 0 0 0 28 24.5C28 18 23 13 18 6Z" fill="url(#tarG)" stroke="#a855f7" stroke-width="1.4" stroke-linejoin="round"/><path d="M13 21C12 24 13.5 27 16 28" stroke="#e9d5ff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".75"/><circle class="ic-pulse" cx="22" cy="25" r="1.4" fill="#c084fc" opacity=".8"/></svg>`;
if (!SVG_IC.C) SVG_IC.C = `<svg class="chaos-svg" viewBox="0 0 36 36"><defs><linearGradient id="blade_chaos" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="30%" stop-color="#4c1d95"/><stop offset="70%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#09090b"/></linearGradient><radialGradient id="core_chaos" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e9d5ff" stop-opacity="0.95"/><stop offset="55%" stop-color="#9461c9" stop-opacity="0.65"/><stop offset="100%" stop-color="#2e1065" stop-opacity="0"/></radialGradient></defs><circle cx="18" cy="18" r="14" fill="url(#core_chaos)"/><g class="ch-top"><polygon points="28,4 21,9 24,14 29,11" fill="url(#blade_chaos)" stroke="#e9d5ff" stroke-width="0.9" stroke-linejoin="round"/><line x1="27.5" y1="5" x2="23" y2="11" stroke="#f8fafc" stroke-width="0.8" opacity="0.85"/></g><g class="ch-mid"><polygon points="20,11 13,17 16,22 23,16" fill="url(#blade_chaos)" stroke="#9461c9" stroke-width="1" stroke-linejoin="round"/><line x1="19.5" y1="12" x2="14.5" y2="18.5" stroke="#e9d5ff" stroke-width="0.8" opacity="0.8"/></g><g class="ch-bot"><polygon points="12,19 7,25 10,27 14,23" fill="url(#blade_chaos)" stroke="#9461c9" stroke-width="0.9" stroke-linejoin="round"/><path d="M5,24 L13,31 M7.5,27.5 L4,31" stroke="#9461c9" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="31" r="1.5" fill="#e9d5ff"/></g><g class="ch-arc" fill="none" stroke="#e9d5ff" stroke-width="1.1" stroke-linecap="round"><path d="M19,9 L21,12 L18,14"/><path d="M13,16 L15,19 L12,21"/><circle cx="25" cy="15" r="0.9" fill="#e9d5ff" stroke="none"/><circle cx="11" cy="14" r="0.8" fill="#9461c9" stroke="none"/><circle cx="22" cy="22" r="0.8" fill="#e9d5ff" stroke="none"/></g></svg>`;
if (!SVG_IC.S) SVG_IC.S = `<svg class="sisyphus-svg" viewBox="0 0 36 36"><defs><radialGradient id="sis_rock_g" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#94a3b8"/><stop offset="55%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></radialGradient></defs><line x1="4" y1="31" x2="32" y2="19" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><line x1="15" y1="22" x2="21" y2="29" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/><path d="M11 11V4M8 7l3-3 3 3" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g class="sis-rock"><circle cx="19" cy="17" r="9.5" fill="url(#sis_rock_g)" stroke="#cbd5e1" stroke-width="1.2"/><path d="M14 13l4 3-2 4M22 12l-2 4 3 3" fill="none" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round"/></g></svg>`;
if (!SVG_IC.P) SVG_IC.P = `<svg class="scorp-svg" viewBox="0 0 36 36"><defs><linearGradient id="scorp_g" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><g class="sc-tail"><path d="M8 31C5 25 6 16 12 11C17 7 24 7 27 11C29 14 27 18 23 17C20 16 20 13 22 12" fill="none" stroke="url(#scorp_g)" stroke-width="4.5" stroke-linecap="round"/><path d="M22 12L28 8L24 15Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.8"/></g><circle class="sc-drop" cx="28" cy="13" r="2" fill="#4ade80"/></svg>`;
SVG_IC.F = `<svg class="asclep-svg" viewBox="0 0 36 36"><defs><linearGradient id="dc_F_lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="dc_F_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><rect x="13.6" y="2.8" width="8.8" height="4.4" rx="1.6" fill="url(#dc_F_gd)" stroke="#fffbeb" stroke-width="0.95"/><path d="M12.6 7.4H23.4L26.8 15.8V27.6A5.4 5.4 0 0 1 21.4 33H14.6A5.4 5.4 0 0 1 9.2 27.6V15.8Z" fill="#0c2a4d" fill-opacity="0.45" stroke="#bae6fd" stroke-width="1.45" stroke-linejoin="round"/><path d="M10.6 19.6C13.6 18.2 15.8 20.8 18 19.6C20.2 18.4 22.4 18.4 25.4 19.6V27.6A4 4 0 0 1 21.4 31.6H14.6A4 4 0 0 1 10.6 27.6Z" fill="url(#dc_F_lq)" stroke="#d1fae5" stroke-width="0.75"/><path d="M12.4 16.4V27.2" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.65"/><path class="asc-snake" d="M9.6 28.4C5.8 25.2 29.8 22.6 25.6 18C21.8 14 9.6 13.8 14.2 9.4" fill="none" stroke="url(#dc_F_gd)" stroke-width="2.6" stroke-linecap="round"/><polygon class="ic-pulse" points="14.2,7.8 16.8,9.4 14.2,11 11.8,9.4" fill="#fef08a" stroke="#78350f" stroke-width="0.65" stroke-linejoin="round"/><circle class="ic-spark" cx="27.2" cy="11.2" r="1.3" fill="#a7f3d0"/></svg>`;
SVG_IC.T = `<svg class="turtle-svg" viewBox="0 0 36 36"><defs><radialGradient id="dc_T_sh" cx="40%" cy="34%" r="68%"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="52%" stop-color="#0284c7"/><stop offset="100%" stop-color="#082f49"/></radialGradient><linearGradient id="dc_T_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><ellipse cx="18" cy="18" rx="13.2" ry="15.2" fill="url(#dc_T_sh)" stroke="url(#dc_T_gd)" stroke-width="2"/><ellipse cx="18" cy="18" rx="10.8" ry="12.8" fill="none" stroke="#bae6fd" stroke-width="0.85" opacity="0.6"/><polygon points="18,9.4 24.4,13.2 24.4,22.8 18,26.6 11.6,22.8 11.6,13.2" fill="#0c4a6e" fill-opacity="0.55" stroke="#e0f2fe" stroke-width="1.35" stroke-linejoin="round"/><path d="M18 3V9.4M18 26.6V33M5.8 12.6L11.6 14.8M30.2 12.6L24.4 14.8M5.8 23.4L11.6 21.2M30.2 23.4L24.4 21.2" fill="none" stroke="#7dd3fc" stroke-width="1.25" stroke-linecap="round"/><polygon class="ic-pulse" points="18,13.4 21.4,18 18,22.6 14.6,18" fill="#38bdf8" stroke="#f0f9ff" stroke-width="0.95" stroke-linejoin="round"/><path d="M11 9.6C12.8 7.2 15.2 6 17.6 5.8" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/></svg>`;
if (!SVG_IC.W) SVG_IC.W = `<svg class="fury-svg" viewBox="0 0 36 36"><rect x="5" y="25" width="4" height="8" rx="1.5" transform="rotate(35 7 29)" fill="#78350f" stroke="#fbbf24" stroke-width="0.8"/><g class="fur-whip" fill="none" stroke-linecap="round"><path d="M9 25C14 16 11 9 21 5" stroke="#c084fc" stroke-width="2.2"/><path d="M10 26C19 20 18 12 29 10" stroke="#9461c9" stroke-width="2.2"/><path d="M11 27C21 25 23 19 32 18" stroke="#7e22ce" stroke-width="2.2"/><circle class="fur-tip" cx="21" cy="5" r="1.8" fill="#fde047"/><circle class="fur-tip" cx="29" cy="10" r="1.8" fill="#fde047"/><circle class="fur-tip" cx="32" cy="18" r="1.8" fill="#fde047"/></g></svg>`;
SVG_IC.G = `<svg class="helios-svg" viewBox="0 0 36 36"><defs><radialGradient id="dc_G_sn" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#f97316"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient><linearGradient id="dc_G_ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="52%" stop-color="#991b1b"/><stop offset="100%" stop-color="#450a0a"/></linearGradient><linearGradient id="dc_G_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="11.2" r="6.2" fill="url(#dc_G_sn)" stroke="#fffbeb" stroke-width="1.2"/><g stroke="#fde047" stroke-width="1.5" stroke-linecap="round"><line x1="18" y1="1.8" x2="18" y2="4"/><line x1="9.4" y1="4.8" x2="11.4" y2="6.8"/><line x1="26.6" y1="4.8" x2="24.6" y2="6.8"/><line x1="6.8" y1="11.2" x2="9.4" y2="11.2"/><line x1="29.2" y1="11.2" x2="26.6" y2="11.2"/></g><path d="M5.6 17.6H26.4L30.8 25.4H8.2Z" fill="url(#dc_G_ch)" stroke="url(#dc_G_gd)" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.6 21.4H26.4" fill="none" stroke="#fde047" stroke-width="1.15" opacity="0.85" stroke-linecap="round"/><g class="hel-w1"><circle cx="11.8" cy="28" r="5.2" fill="#18181b" stroke="url(#dc_G_gd)" stroke-width="1.8"/><line x1="11.8" y1="22.8" x2="11.8" y2="33.2" stroke="#fde047" stroke-width="1.1"/><line x1="6.6" y1="28" x2="17" y2="28" stroke="#fde047" stroke-width="1.1"/><circle cx="11.8" cy="28" r="1.5" fill="#fef08a"/></g><g class="hel-w2"><circle cx="24.4" cy="28" r="5.2" fill="#18181b" stroke="url(#dc_G_gd)" stroke-width="1.8"/><line x1="24.4" y1="22.8" x2="24.4" y2="33.2" stroke="#fde047" stroke-width="1.1"/><line x1="19.2" y1="28" x2="29.6" y2="28" stroke="#fde047" stroke-width="1.1"/><circle cx="24.4" cy="28" r="1.5" fill="#fef08a"/></g></svg>`;
SVG_IC.L = `<svg class="achilles-svg" viewBox="0 0 36 36"><defs><linearGradient id="dc_L_tp" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#b45309"/><stop offset="48%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#ffffff"/></linearGradient><linearGradient id="dc_L_cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#991b1b"/></linearGradient></defs><path d="M4.6 31.4L23.4 12.6" fill="none" stroke="#451a03" stroke-width="4.6" stroke-linecap="round"/><path d="M4.6 31.4L23.4 12.6" fill="none" stroke="#b45309" stroke-width="2.4" stroke-linecap="round"/><path d="M16.2 15.8C13.6 13.8 11.4 13.6 8.8 14.4C10.8 16.4 12.8 17.8 15.6 18.4Z" fill="url(#dc_L_cr)" stroke="#fecdd3" stroke-width="0.9" stroke-linejoin="round"/><path d="M20.2 19.8C22.2 22.4 22.4 24.6 21.6 27.2C19.6 25.2 18.2 23.2 17.6 20.4Z" fill="url(#dc_L_cr)" stroke="#fecdd3" stroke-width="0.9" stroke-linejoin="round"/><polygon points="18.8,14 22,10.8 25.2,14 22,17.2" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.9" stroke-linejoin="round"/><polygon points="33.4,2.6 19.8,9.8 23,13 26.2,16.2" fill="url(#dc_L_tp)" stroke="#fef9c3" stroke-width="1.25" stroke-linejoin="round"/><line class="ach-glint" x1="31.4" y1="4.6" x2="23.2" y2="12.8" stroke="#ffffff" stroke-width="1.45" stroke-linecap="round"/><circle cx="4.4" cy="31.6" r="1.9" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.75"/></svg>`;
SVG_IC.E = `<svg class="erebus-svg" viewBox="0 0 36 36"><defs><radialGradient id="dc_E_bg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#09090b"/><stop offset="56%" stop-color="#4c0519"/><stop offset="100%" stop-color="#9333ea" stop-opacity="0"/></radialGradient><linearGradient id="dc_E_ht" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs><circle cx="18" cy="18" r="16" fill="url(#dc_E_bg)"/><g class="ere-vort" fill="none" stroke-linecap="round"><path d="M18 3.6A14.4 14.4 0 0 1 32.4 18M18 32.4A14.4 14.4 0 0 1 3.6 18" stroke="#e11d48" stroke-width="1.85"/><path d="M32.4 18A14.4 14.4 0 0 1 18 32.4M3.6 18A14.4 14.4 0 0 1 18 3.6" stroke="#c084fc" stroke-width="1.5" stroke-dasharray="4 3"/></g><g class="ere-heart"><path d="M18 26.8C13.6 23.2 10.2 20 10.2 16.2A4.4 4.4 0 0 1 18 13.4A4.4 4.4 0 0 1 25.8 16.2C25.8 20 22.4 23.2 18 26.8Z" fill="url(#dc_E_ht)" stroke="#f43f5e" stroke-width="1.65" stroke-linejoin="round"/><path class="ic-pulse" d="M18 13.2L16.2 17.4L19.4 19.6L17.4 25.6" fill="none" stroke="#fda4af" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
SVG_IC.B = `<svg class="hebe-svg" viewBox="0 0 36 36"><defs><linearGradient id="dc_B_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><radialGradient id="dc_B_el" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#dcfce7"/><stop offset="55%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></radialGradient></defs><ellipse cx="18" cy="12" rx="9.6" ry="2.8" fill="url(#dc_B_el)" stroke="#a7f3d0" stroke-width="1.15"/><path d="M8.4 12H27.6C27.2 19.4 23.2 23.6 18 23.6C12.8 23.6 8.8 19.4 8.4 12Z" fill="url(#dc_B_gd)" stroke="#fffbeb" stroke-width="1.4" stroke-linejoin="round"/><path d="M11 15.2H25" fill="none" stroke="#fef9c3" stroke-width="0.95" opacity="0.75" stroke-linecap="round"/><polygon class="ic-pulse" points="18,15.6 20.6,18.4 18,21.2 15.4,18.4" fill="#34d399" stroke="#ecfdf5" stroke-width="0.85" stroke-linejoin="round"/><rect x="16.2" y="23.6" width="3.6" height="5.8" fill="url(#dc_B_gd)" stroke="#fef08a" stroke-width="0.7"/><path d="M10.4 32.2H25.6L23.6 29.2H12.4Z" fill="url(#dc_B_gd)" stroke="#fffbeb" stroke-width="0.95" stroke-linejoin="round"/><circle class="heb-drop" cx="14.4" cy="6.6" r="1.6" fill="#86efac" stroke="#ecfdf5" stroke-width="0.5"/><circle class="heb-drop" cx="21.8" cy="4.6" r="1.4" fill="#fde047" stroke="#fffbeb" stroke-width="0.5"/></svg>`;
SVG_IC.K = `<svg class="titan-svg" viewBox="0 0 36 36"><defs><radialGradient id="dc_K_bd" cx="36%" cy="34%" r="68%"><stop offset="0%" stop-color="#fda4af"/><stop offset="44%" stop-color="#dc2626"/><stop offset="100%" stop-color="#450a0a"/></radialGradient><radialGradient id="dc_K_au" cx="50%" cy="55%" r="50%"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.45"/><stop offset="100%" stop-color="#ef4444" stop-opacity="0"/></radialGradient></defs><circle class="ic-pulse" cx="18" cy="21" r="14.5" fill="url(#dc_K_au)"/><g class="tit-drop"><path d="M18 3C11.8 12.2 7.6 17.6 7.6 24A10.4 10.4 0 0 0 28.4 24C28.4 17.6 24.2 12.2 18 3Z" fill="url(#dc_K_bd)" stroke="#fecaca" stroke-width="1.5" stroke-linejoin="round"/><path d="M18 5.2C14 12.8 10.4 17.8 10.4 23.6C10.4 27.6 13.6 30.8 17.6 31.2" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.48"/><path class="ic-pulse" d="M13.6 19.6L18.4 22.8L16.2 28.6M22.2 17.4L19.6 21.8L23 25.2" fill="none" stroke="#fef08a" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/><circle class="ic-spark" cx="18" cy="14.2" r="1.35" fill="#fef08a"/></g></svg>`;
SVG_IC.N = `<svg class="nemesis-svg" viewBox="0 0 36 36"><defs><linearGradient id="dc_nem_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_nem_sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs><rect x="16.4" y="7.2" width="3.2" height="22.4" rx="1.2" fill="url(#dc_nem_gd)" stroke="#fef9c3" stroke-width="0.7"/><path d="M9.6 32.8H26.4L23.8 29.4H12.2Z" fill="url(#dc_nem_gd)" stroke="#fffbeb" stroke-width="0.95" stroke-linejoin="round"/><polygon class="ic-pulse" points="18,2.6 20.6,5.8 18,9 15.4,5.8" fill="#fef08a" stroke="#f59e0b" stroke-width="0.85" stroke-linejoin="round"/><g class="nem-beam"><path d="M5.8 11.4Q18 9.2 30.2 11.4" fill="none" stroke="url(#dc_nem_gd)" stroke-width="2.4" stroke-linecap="round"/><path d="M6.2 11.4L3 20.2H9.4ZM29.8 11.4L26.6 20.2H33Z" fill="none" stroke="#e2e8f0" stroke-width="1.05" stroke-linejoin="round"/><path d="M2.2 20.2H10.2A4 4 0 0 1 2.2 20.2Z" fill="url(#dc_nem_gd)" stroke="#fffbeb" stroke-width="0.95" stroke-linejoin="round"/><path d="M25.8 20.2H33.8A4 4 0 0 1 25.8 20.2Z" fill="url(#dc_nem_sl)" stroke="#ffffff" stroke-width="0.95" stroke-linejoin="round"/></g></svg>`;

async function waveSurfFx(act, isTide, onHeal) {
 const myGame = gameId;
 const C = seatC(act), pl = $("p" + act);
 const W = 152, H = 164;
 const box = document.createElement("div");
 box.style.cssText = `position:fixed;left:${C.x - W / 2}px;top:${C.y - H / 2}px;width:${W}px;height:${H}px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 14px #38bdf8) drop-shadow(0 0 26px #0284c7)`;
 let streams = "";
 const cols = ["#e0f2fe", "#7dd3fc", "#38bdf8", "#0284c7"];
 for (let s = 0; s < 4; s++) {
 let d = "";
 const ph = s * (Math.PI / 2);
 for (let j = 0; j <= 44; j++) {
 const u = j / 44;
 const ang = ph + u * Math.PI * 3.4;
 const rad = (54 * (1 - u * 0.42)) + Math.sin(u * 12 + s) * 5;
 const x = W / 2 + Math.cos(ang) * rad;
 const y = (H - 18) - u * (H - 36) + Math.sin(ang) * 14 * (1 - u * 0.5);
 d += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
 }
 const sw = isTide ? (5.2 - s * 0.7) : (4.2 - s * 0.6);
 streams += `<path class="wv-st" data-s="${s}" pathLength="1" stroke-dasharray="0.38 1" stroke-dashoffset="1" d="${d}" fill="none" stroke="${cols[s]}" stroke-width="${sw}" stroke-linecap="round"/>`;
 }
 box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible">${streams}</svg>`;
 document.body.appendChild(box);
 snd("heal");

 const pathAnims = Array.from(box.querySelectorAll(".wv-st")).map(p => {
 const s = +p.dataset.s;
 return p.animate ? p.animate([
 { strokeDashoffset: 1, opacity: 0.2 },
 { strokeDashoffset: 0.35, opacity: 1, offset: 0.45 },
 { strokeDashoffset: -0.45, opacity: 0 }
 ], { duration: 680, delay: s * 45, easing: "cubic-bezier(.22,.8,.32,1)", fill: "forwards" }).finished.catch(() => {}) : sl(680);
 });

 const bCount = isTide ? 40 : 28;
 for (let k = 0; k < bCount; k++) {
 const b = document.createElement("div");
 const sz = 4 + Math.random() * (isTide ? 10 : 7);
 const startX = C.x + (Math.random() - 0.5) * 92;
 const startY = C.y + 42 + Math.random() * 26;
 const sway = (Math.random() - 0.5) * 65;
 const lift = -(85 + Math.random() * 75);
 const isFoam = k % 3 === 0;
 b.style.cssText = `position:fixed;left:${startX - sz / 2}px;top:${startY - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;pointer-events:none;z-index:74;background:${isFoam ? "radial-gradient(circle,#fff,#bae6fd 70%,transparent)" : "radial-gradient(circle at 30% 30%,#fff,#7dd3fc 35%,#0284c7 80%,transparent)"};border:${isFoam ? "none" : "1px solid rgba(224,242,254,0.75)"};box-shadow:0 0 8px #38bdf8`;
 document.body.appendChild(b);
 an(b, [
 { transform: "translate(0,0) scale(0.3)", opacity: 0 },
 { transform: `translate(${sway * 0.5}px,${lift * 0.55}px) scale(1.1)`, opacity: 0.95, offset: 0.45 },
 { transform: `translate(${sway}px,${lift}px) scale(0.2)`, opacity: 0 }
 ], 520 + Math.random() * 280, { delay: Math.random() * 180, easing: "ease-out" }).then(() => b.remove());
 }

 await sl(340);
 if (myGame !== gameId) return;
 onHeal();
 shock(C.x, C.y, isTide ? "#38bdf8" : "#4ade80", isTide ? 195 : 140);
 ring(C.x, C.y, "#bae6fd", isTide ? 150 : 110);
 if (isTide) {
 ring(C.x, C.y, "#0284c7", 185);
 sparkBurst(C.x, C.y, ["#ffffff", "#bae6fd", "#38bdf8", "#2dd4bf"], 30, 125);
 }
 if (pl && pl.animate) {
 pl.animate([
 { filter: "brightness(1) drop-shadow(0 0 0px #38bdf8)" },
 { filter: `brightness(1.28) drop-shadow(0 0 ${isTide ? 22 : 14}px #38bdf8)` },
 { filter: "brightness(1) drop-shadow(0 0 0px #38bdf8)" }
 ], { duration: 540, easing: "ease-out" });
 }
 await Promise.all(pathAnims);
 if (myGame !== gameId) return;
 box.remove();
}

async function slingShotFx(act, def, isBonus, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const slg = fxBox(SVG_IC.D, 86, A.x, A.y);
 slg.style.zIndex = 72;
 slg.style.filter = isBonus ? "drop-shadow(0 0 16px #fbbf24)" : "drop-shadow(0 0 10px #94a3b8)";
 snd("throw");
 await an(slg, [
 { transform: "scale(.6) rotate(0deg)", opacity: 0 },
 { transform: "scale(1.1) rotate(360deg)", opacity: 1, offset: .5 },
 { transform: "scale(1.2) rotate(720deg)", opacity: 1 }
 ], 320, { easing: "ease-in" });
 if (myGame !== gameId) return;
 slg.remove();
 const rock = document.createElement("div");
 const sz = isBonus ? 28 : 22;
 rock.style.cssText = `position:fixed;left:${A.x - sz / 2}px;top:${A.y - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f8fafc,#94a3b8 55%,#334155);border:2px solid ${isBonus ? "#fde047" : "#e2e8f0"};box-shadow:0 0 ${isBonus ? 22 : 12}px ${isBonus ? "#fbbf24" : "#94a3b8"};z-index:73;pointer-events:none`;
 document.body.appendChild(rock);
 const stop = trail(rock, isBonus ? "#fbbf24" : "#94a3b8");
 await an(rock, [
 { transform: "translate(0,0) scale(.8) rotate(0deg)" },
 { transform: `translate(${dx}px,${dy}px) scale(${isBonus ? 1.35 : 1.1}) rotate(540deg)` }
 ], 210, { easing: "cubic-bezier(.2,.8,.4,1)" });
 if (myGame !== gameId) return;
 stop(); rock.remove();
 snd("hit", isBonus ? 30 : 18);
 if (isBonus) snd("shatter");
 onHit();
 shake($("p" + def));
 shock(D.x, D.y, isBonus ? "#fbbf24" : "#94a3b8", isBonus ? 175 : 130);
 sparkBurst(D.x, D.y, isBonus ? ["#fde047", "#fbbf24", "#ffffff", "#cbd5e1"] : ["#f8fafc", "#94a3b8", "#64748b"], isBonus ? 26 : 16, isBonus ? 130 : 90);
 if (isBonus) pop(def, "КРИТ −22!", "#fde047");
}

async function pitchTarFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), pd = $("p" + def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const dist = Math.hypot(dx, dy) || 1;
 const nx = -dy / dist, ny = dx / dist;
 const arc = 55;

 const orbEl = document.createElement("div");
 orbEl.style.cssText = `position:fixed;left:${A.x - 15}px;top:${A.y - 15}px;width:30px;height:30px;border-radius:50%;z-index:74;pointer-events:none;background:radial-gradient(circle at 32% 30%,#f3e8ff 0%,#c084fc 18%,#3b0764 48%,#09090b 82%);border:1.5px solid #a855f7;box-shadow:0 0 16px #a855f7,0 0 30px #581c87,inset 0 0 8px #e9d5ff`;
 document.body.appendChild(orbEl);
 snd("throw");

 const DUR_MS = 380;
 await new Promise(res => {
 let t0 = null, lastP = 0;
 const step = now => {
 if (!t0) t0 = now;
 const u = Math.min(1, (now - t0) / DUR_MS);
 const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
 const curve = Math.sin(u * Math.PI) * arc;
 const cx = A.x + dx * e + nx * curve;
  const cy = A.y + dy * e + ny * curve;
  const sc = 0.75 + Math.sin(u * Math.PI) * 0.45;
  orbEl.style.left = "0";
  orbEl.style.top = "0";
  orbEl.style.transform = `translate3d(${(cx - 15).toFixed(1)}px,${(cy - 15).toFixed(1)}px,0) scale(${sc.toFixed(2)})`;

  const pScale = window.vfxParticleScale ? vfxParticleScale(false) : 1;
  if (pScale > 0 && now - lastP > (pScale < 1 ? 42 : 20)) {
   lastP = now;
   const sm = document.createElement("div");
   const sSz = 8 + Math.random() * 10;
   sm.style.cssText = `position:fixed;left:${cx + (Math.random() - 0.5) * 10 - sSz / 2}px;top:${cy + (Math.random() - 0.5) * 10 - sSz / 2}px;width:${sSz}px;height:${sSz}px;border-radius:50%;pointer-events:none;z-index:73;background:radial-gradient(circle,#18181b 30%,#7e22ce 70%,transparent);box-shadow:0 0 8px #a855f7`;
   (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(sm);
   an(sm, [
    { transform: "scale(1)", opacity: 0.85 },
    { transform: `translate(${(Math.random() - 0.5) * 22}px,${10 + Math.random() * 16}px) scale(0.2)`, opacity: 0 }
   ], 280, { easing: "ease-out" }).then(() => sm.remove());
  }
  if (u >= 1 || !orbEl.isConnected) { res(); return false; }
  return true;
  };
  if (window.FrameLimiter) FrameLimiter.animate(step);
  else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
 });
 if (myGame !== gameId) return;
 orbEl.remove();

 snd("poison"); snd("thud");
 onHit();
 shock(D.x, D.y, "#a855f7", 170);
 ring(D.x, D.y, "#581c87", 130);

 for (let k = 0; k < 25; k++) {
 const dr = document.createElement("div");
 const w = 6 + Math.random() * 7;
 const ang = (k / 25) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
 const rad = 35 + Math.random() * 75;
 const tx = Math.cos(ang) * rad;
 const ty = Math.sin(ang) * rad + 28;
 dr.style.cssText = `position:fixed;left:${D.x - w / 2}px;top:${D.y - w / 2}px;width:${w}px;height:${w * 1.35}px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;pointer-events:none;z-index:75;background:radial-gradient(circle at 35% 30%,#c084fc 0%,#18181b 55%,#09090b 100%);border:1px solid #a855f7;box-shadow:0 0 8px #9333ea`;
 document.body.appendChild(dr);
 an(dr, [
 { transform: "translate(0,0) scale(1.1)", opacity: 1 },
 { transform: `translate(${tx * 0.65}px,${ty * 0.5 - 12}px) scale(1)`, opacity: 0.95, offset: 0.45 },
 { transform: `translate(${tx}px,${ty + 22}px) scale(0.3)`, opacity: 0 }
 ], 480 + Math.random() * 240, { easing: "cubic-bezier(.2,.7,.3,1)" }).then(() => dr.remove());
 }

 if (pd && pd.animate) {
 pd.animate([
 { transform: "translate(-50%, -50%) translateY(0px) scale(1)", filter: "brightness(1)" },
 { transform: "translate(-50%, -50%) translateY(9px) scale(1.03, 0.94)", filter: "brightness(0.55) contrast(1.25) drop-shadow(0 0 18px #a855f7)", offset: 0.35 },
 { transform: "translate(-50%, -50%) translateY(5px) scale(1.01, 0.97)", filter: "brightness(0.75) drop-shadow(0 0 14px #9333ea)", offset: 0.7 },
 { transform: "translate(-50%, -50%) translateY(0px) scale(1)", filter: "brightness(1)" }
 ], { duration: 640, easing: "ease-out" });
 }
 pop(def, "УПОВІЛЬНЕНО!", "#c084fc");
 await sl(380);
}

SVG_IC.c = `<svg class="ic-float" viewBox="0 0 36 36"><defs><linearGradient id="dc_c_lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#334155"/></linearGradient><linearGradient id="dc_c_rt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M18 3.2C9.8 3.2 5.6 8.6 5.6 16.6C5.6 25.2 11.4 31.2 18 33.4V3.2Z" fill="url(#dc_c_lt)" stroke="#f8fafc" stroke-width="1.35" stroke-linejoin="round"/><path d="M18 3.2C26.2 3.2 30.4 8.6 30.4 16.6C30.4 25.2 24.6 31.2 18 33.4V3.2Z" fill="url(#dc_c_rt)" stroke="#fef08a" stroke-width="1.35" stroke-linejoin="round"/><path d="M8.8 11.4Q12.6 8.8 15.8 10.6" fill="none" stroke="#64748b" stroke-width="1.2" stroke-linecap="round"/><path d="M27.2 11.4Q23.4 8.8 20.2 10.6" fill="none" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="12.4" cy="15.8" rx="3" ry="2" fill="#0f172a" stroke="#e2e8f0" stroke-width="0.65"/><circle class="ic-pulse" cx="12.4" cy="15.8" r="1.25" fill="#c084fc"/><ellipse cx="23.6" cy="15.8" rx="3" ry="2" fill="#1c0a02" stroke="#fef08a" stroke-width="0.65"/><circle class="ic-pulse" cx="23.6" cy="15.8" r="1.25" fill="#fef08a"/><path d="M10.4 24.4Q14.2 21.4 18 24.4" stroke="#0f172a" stroke-width="1.75" fill="none" stroke-linecap="round"/><path d="M18 23.2Q21.8 26.8 25.6 23.2" stroke="#451a03" stroke-width="1.75" fill="none" stroke-linecap="round"/><path class="ic-spark" d="M18 1.6V34.4" stroke="#ffffff" stroke-width="1.45" stroke-dasharray="2.4 1.6" stroke-linecap="round"/><polygon class="ic-pulse" points="18,4.6 19.6,6.8 18,9 16.4,6.8" fill="#e879f9" stroke="#ffffff" stroke-width="0.6"/></svg>`;

const FAFNIR_BLADE_SVG = `<svg viewBox="0 0 120 120" style="overflow:visible"><defs><linearGradient id="fbG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="40%" stop-color="#e7e5e4"/><stop offset="78%" stop-color="#44403c"/><stop offset="100%" stop-color="#0c0a09"/></linearGradient><linearGradient id="fbV" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs><path d="M14 22C20 10 38 8 50 18L28 44C16 38 11 30 14 22Z" fill="#3b0764" stroke="#c084fc" stroke-width="2.5"/><path d="M46 16C78 30 98 60 104 106C70 88 42 64 26 42Z" fill="url(#fbG)" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 30C64 44 82 68 92 94" stroke="url(#fbV)" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="104" cy="106" r="4.5" fill="#fde047"/></svg>`;

async function fafnirFx(act, def, isAmbush, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 if (!isAmbush) {
 const f = fxBox(FAFNIR_BLADE_SVG, 96, A.x, A.y);
 f.style.zIndex = 72;
 f.style.filter = "drop-shadow(0 0 14px #c084fc) drop-shadow(0 4px 8px #000)";
 const stop = trail(f, "#c084fc");
 snd("throw");
 await an(f, [
 { transform: "translate(0,0) scale(.5) rotate(-60deg)", opacity: 0 },
 { transform: `translate(${dx * .5}px,${dy * .5 - 55}px) scale(1.1) rotate(140deg)`, opacity: 1, offset: .55 },
 { transform: `translate(${dx}px,${dy}px) scale(1.2) rotate(320deg)`, opacity: 1 }
 ], 340, { easing: "cubic-bezier(.3,.1,.2,1)" });
 if (myGame !== gameId) return;
 stop(); f.remove();
 snd("slice");
 onHit();
 const slLine = document.createElement("div");
 slLine.style.cssText = `position:fixed;left:${D.x - 75}px;top:${D.y - 3}px;width:150px;height:6px;background:linear-gradient(90deg,transparent,#fde047,#e879f9,#fff,transparent);box-shadow:0 0 18px #c084fc;z-index:73;pointer-events:none`;
 document.body.appendChild(slLine);
 an(slLine, [{ transform: "rotate(-35deg) scaleX(.2)", opacity: 1 }, { transform: "rotate(-35deg) scaleX(1.25)", opacity: 1, offset: .4 }, { transform: "rotate(-35deg) scaleX(1.5)", opacity: 0 }], 320).then(() => slLine.remove());
 shock(D.x, D.y, "#c084fc", 145);
 sparkBurst(D.x, D.y, ["#fde047", "#c084fc", "#ffffff"], 18, 100);
 return;
 }
 const vg = document.createElement("div");
 vg.style.cssText = `position:fixed;inset:0;z-index:68;pointer-events:none;opacity:0;background:radial-gradient(circle at ${D.x}px ${D.y}px, rgba(234,179,8,.18) 0, rgba(88,28,135,.38) 38%, rgba(9,5,18,.82) 78%)`;
 document.body.appendChild(vg);
 const f1 = fxBox(FAFNIR_BLADE_SVG, 134, D.x - 68, D.y - 78);
 const f2 = fxBox(FAFNIR_BLADE_SVG, 134, D.x + 68, D.y - 78);
 f1.style.zIndex = f2.style.zIndex = 73;
 f1.style.filter = f2.style.filter = "drop-shadow(0 0 18px #fde047) drop-shadow(0 0 28px #a855f7)";
 snd("thud");
 await Promise.all([
 an(vg, [{ opacity: 0 }, { opacity: 1 }], 220),
 an(f1, [{ transform: "translate(-35px,-40px) scale(.5) rotate(-25deg)", opacity: 0 }, { transform: "translate(0,0) scale(1.15) rotate(8deg)", opacity: 1 }], 220, { easing: "cubic-bezier(.2,1.4,.4,1)" }),
 an(f2, [{ transform: "translate(35px,-40px) scale(-.5,.5) rotate(-25deg)", opacity: 0 }, { transform: "translate(0,0) scale(-1.15,1.15) rotate(8deg)", opacity: 1 }], 220, { easing: "cubic-bezier(.2,1.4,.4,1)" })
 ]);
 if (myGame !== gameId) return;
 snd("slice"); MatchCleanup.setTimeout(() => snd("shatter"), 45);
 await Promise.all([
 an(f1, [{ transform: "translate(0,0) scale(1.15) rotate(8deg)" }, { transform: "translate(62px,72px) scale(1.28) rotate(28deg)" }], 115, { easing: "cubic-bezier(.9,0,.1,1)" }),
 an(f2, [{ transform: "translate(0,0) scale(-1.15,1.15) rotate(8deg)" }, { transform: "translate(-62px,72px) scale(-1.28,1.28) rotate(28deg)" }], 115, { easing: "cubic-bezier(.9,0,.1,1)" })
 ]);
 if (myGame !== gameId) return;
 onHit();
 crackTable();
 shake($("p" + def));
 [-38, 38].forEach(ang => {
 const cr = document.createElement("div");
 cr.style.cssText = `position:fixed;left:${D.x - 85}px;top:${D.y - 3}px;width:170px;height:6px;background:linear-gradient(90deg,transparent,#fde047,#f43f5e,#fff,#fde047,transparent);box-shadow:0 0 20px #fde047;z-index:74;pointer-events:none`;
 document.body.appendChild(cr);
 an(cr, [{ transform: `rotate(${ang}deg) scaleX(.2)`, opacity: 1 }, { transform: `rotate(${ang}deg) scaleX(1.3)`, opacity: 1, offset: .45 }, { transform: `rotate(${ang}deg) scaleX(1.6)`, opacity: 0 }], 360).then(() => cr.remove());
 });
 shock(D.x, D.y, "#fde047", 195);
 starburst(D.x, D.y, "#c084fc", 150);
 sparkBurst(D.x, D.y, ["#fde047", "#c084fc", "#f43f5e", "#ffffff"], 30, 140);
 pop(def, "ЗАСІДКА −25!", "#fde047");
 await Promise.all([
 an(f1, [{ opacity: 1 }, { opacity: 0, transform: "translate(85px,98px) scale(.9) rotate(35deg)" }], 250),
 an(f2, [{ opacity: 1 }, { opacity: 0, transform: "translate(-85px,98px) scale(-.9,.9) rotate(35deg)" }], 250),
 an(vg, [{ opacity: 1 }, { opacity: 0 }], 260)
 ]);
 if (myGame !== gameId) return;
 f1.remove(); f2.remove(); vg.remove();
}

async function shackleFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y, ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const dist = Math.hypot(dx, dy) || 1, ux = dx / dist, uy = dy / dist;
 const sx = A.x + ux * 42, sy = A.y + uy * 42, clen = Math.max(50, dist - 84);
 const nl = Math.max(3, Math.round(clen / 20));
 let links = "";
 for (let k = 0; k < nl; k++) {
 const cxk = 12 + k * (clen - 24) / Math.max(1, nl - 1);
 links += k % 2 ? `<ellipse cx="${cxk}" cy="13" rx="5" ry="7"/>` : `<ellipse cx="${cxk}" cy="13" rx="11" ry="6.5"/>`;
 }
 const chain = document.createElement("div");
 chain.style.cssText = `position:fixed;left:${sx}px;top:${sy - 13}px;width:${clen}px;height:26px;z-index:71;pointer-events:none;transform-origin:0 50%;transform:rotate(${ang}deg);clip-path:inset(-24px 100% -24px -24px);filter:drop-shadow(0 0 8px #00f5d4) drop-shadow(0 0 16px #14b8a6)`;
 chain.innerHTML = `<svg viewBox="0 0 ${clen} 26" width="${clen}" height="26" style="overflow:visible"><g fill="rgba(45,212,191,0.16)" stroke="#5eead4" stroke-width="2.4">${links}</g></svg>`;
 getVfxLayer().appendChild(MatchCleanup.trackVfx(chain));
 snd("forgeChain");
 await an(chain, [{ clipPath: "inset(-24px 100% -24px -24px)" }, { clipPath: "inset(-24px -24px -24px -24px)" }], 380, { easing: "cubic-bezier(.3,.7,.3,1)" });
 if (myGame !== gameId) return;

 onHit();
 snd("shield");
 const chains = document.createElement("div");
 chains.style.cssText = `position:fixed;left:${D.x - 54}px;top:${D.y - 62}px;width:108px;height:124px;z-index:72;pointer-events:none;filter:drop-shadow(0 0 12px #00f5d4)`;
 chains.innerHTML = `<svg viewBox="0 0 108 124"><g stroke="#5eead4" stroke-width="3.5" stroke-dasharray="8 5" fill="none" stroke-linecap="round" opacity=".88"><line x1="12" y1="22" x2="96" y2="96"/><line x1="96" y1="22" x2="12" y2="96"/><polygon points="8,18 100,18 100,92 54,118 8,92" stroke="#2dd4bf" stroke-width="2.4"/></g></svg>`;
 const lock = document.createElement("div");
 lock.style.cssText = `position:fixed;left:${D.x - 52}px;top:${D.y - 58}px;width:104px;height:116px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 16px #00f5d4) drop-shadow(0 0 30px #14b8a6)`;
 lock.innerHTML = `<svg viewBox="0 0 100 112" style="overflow:visible">
 <g id="shackleArc" style="transform:translateY(-18px)">
 <path d="M30 48 V26 A20 20 0 0 1 70 26 V48" fill="none" stroke="#ccfbf1" stroke-width="6.5" stroke-linecap="round"/>
 <path d="M30 48 V26 A20 20 0 0 1 70 26 V48" fill="none" stroke="#2dd4bf" stroke-width="3.5" stroke-linecap="round"/>
 </g>
 <rect x="18" y="46" width="64" height="52" rx="12" fill="rgba(13,148,136,0.28)" stroke="#5eead4" stroke-width="3.5"/>
 <rect x="23" y="51" width="54" height="42" rx="8" fill="rgba(204,251,241,0.08)" stroke="#99f6e4" stroke-width="1.2" stroke-dasharray="4 3"/>
 <circle cx="50" cy="67" r="6.5" fill="rgba(4,47,46,0.85)" stroke="#ccfbf1" stroke-width="2.2"/>
 <path d="M46.5 72 H53.5 L55.5 86 H44.5 Z" fill="rgba(4,47,46,0.85)" stroke="#ccfbf1" stroke-width="2"/>
 </svg>`;
 getVfxLayer().append(MatchCleanup.trackVfx(chains), MatchCleanup.trackVfx(lock));
 const shackleArc = lock.querySelector("#shackleArc");
 await Promise.all([
 an(chains, [{ transform: "scale(1.45)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], 210, { easing: "ease-out" }),
 an(lock, [{ transform: "scale(1.35)", opacity: 0 }, { transform: "scale(1)", opacity: 0.95 }], 210, { easing: "cubic-bezier(.2,1.4,.4,1)" })
 ]);
 if (myGame !== gameId) return;
 if (shackleArc && shackleArc.animate) {
 await shackleArc.animate([{ transform: "translateY(-18px)" }, { transform: "translateY(0px)" }], { duration: 110, fill: "forwards", easing: "cubic-bezier(.9,0,.1,1)" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 }
 snd("forgeStrike",{material:"guard",pitch:1.36});
 shake($("p" + def));
 shock(D.x, D.y, "#2dd4bf", 180);
 ring(D.x, D.y, "#ccfbf1", 125);
 sparkBurst(D.x, D.y, ["#ccfbf1", "#5eead4", "#2dd4bf", "#0d9488"], 26, 120);
 pop(def, "ЗАМКНЕНО!", "#5eead4");
 await sl(300);
 if (myGame !== gameId) return;
 await Promise.all([
 an(chain, [{ opacity: 1 }, { opacity: 0 }], 260),
 an(chains, [{ opacity: 1 }, { opacity: 0, transform: "scale(.92)" }], 260),
 an(lock, [{ opacity: 0.95, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.18)" }], 260)
 ]);
 if (myGame !== gameId) return;
 for (const node of [chain,chains,lock]) {
   MatchCleanup.untrackVfx(node);
   node.remove();
 }
}

async function burnHealCardFx(act, c) {
 const myGame = gameId;
 const slot = T[act] && T[act].e;
 const C = seatC(act);
 let cx = C.x, cy = C.y;
 if (slot && slot.isConnected) {
 const r = slot.getBoundingClientRect();
 cx = r.left + r.width / 2;
 cy = r.top + r.height / 2;
 }
 const fl = document.createElement("div");
 fl.style.cssText = `position:fixed;left:${cx - 68}px;top:${cy - 92}px;width:136px;height:176px;z-index:76;pointer-events:none;filter:drop-shadow(0 0 18px #00f5d4) drop-shadow(0 0 32px #14b8a6)`;
 fl.innerHTML = `<svg viewBox="0 0 120 160" style="overflow:visible">
 <defs>
 <linearGradient id="cyFl1" x1="0" y1="1" x2="0" y2="0">
 <stop offset="0%" stop-color="#0f766e" stop-opacity=".95"/>
 <stop offset="45%" stop-color="#14b8a6" stop-opacity=".88"/>
 <stop offset="80%" stop-color="#5eead4" stop-opacity=".75"/>
 <stop offset="100%" stop-color="#ccfbf1" stop-opacity="0"/>
 </linearGradient>
 </defs>
 <path d="M18 148 C6 112 18 74 34 46 C32 70 44 76 46 48 C52 24 64 8 62 2 C76 24 82 52 74 74 C86 60 94 42 92 26 C108 58 112 104 98 148 Z" fill="url(#cyFl1)"/>
 <path d="M32 148 C26 118 36 88 50 64 C50 82 60 84 62 56 C72 78 78 104 72 122 C82 108 88 94 86 80 C94 104 92 130 84 148 Z" fill="#ccfbf1" opacity=".7"/>
 </svg>`;
 document.body.appendChild(fl);
 snd("forgeChain"); snd("shatter");
 const anims = [
 an(fl, [
 { transform: "scale(.4, .2) translateY(40px)", opacity: 0 },
 { transform: "scale(1.15, 1.2) translateY(-6px)", opacity: 1, offset: .45 },
 { transform: "scale(1.3, 1.45) translateY(-28px)", opacity: 0 }
 ], 680, { easing: "ease-out" })
 ];
 if (slot && slot.animate) {
 anims.push(slot.animate([
 { filter: "brightness(1)", transform: "scale(1)", opacity: 1 },
 { filter: "brightness(2.4) sepia(1) hue-rotate(130deg) saturate(4) drop-shadow(0 0 22px #00f5d4)", transform: "scale(1.08) rotate(-4deg)", opacity: 1, offset: .35 },
 { filter: "brightness(.3) grayscale(1) blur(3px)", transform: "scale(.55) translateY(-35px) rotate(10deg)", opacity: 0 }
 ], { duration: 640, fill: "forwards", easing: "ease-in" }).finished.catch(() => {}));
 }
 for (let k = 0; k < 22; k++) {
 const p = document.createElement("div");
 const sz = 5 + Math.random() * 8;
 p.style.cssText = `position:fixed;left:${cx + (Math.random() - .5) * 76}px;top:${cy + (Math.random() - .5) * 86}px;width:${sz}px;height:${sz * 1.5}px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:${["#ccfbf1", "#5eead4", "#2dd4bf", "#0d9488"][k % 4]};box-shadow:0 0 10px #00f5d4;z-index:77;pointer-events:none`;
 document.body.appendChild(p);
 an(p, [
 { transform: "translate(0,0) scale(1)", opacity: 1 },
 { transform: `translate(${(Math.random() - .5) * 70}px,-${65 + Math.random() * 75}px) scale(.15)`, opacity: 0 }
 ], 520 + Math.random() * 260, { easing: "ease-out" }).then(() => p.remove());
 }
 shock(cx, cy, "#2dd4bf", 165);
 pop(act, "ЗГОРІЛО В ПОЛУМ'Ї!", "#5eead4");
 burst(act, "#2dd4bf");
 await Promise.all(anims);
 if (myGame !== gameId) return;
 fl.remove();
}

async function mimicMorphFx(act, clonedCard) {
 const myGame = gameId;
 const slot = T[act] && T[act].e;
 const C = seatC(act);
 snd("swap");
 sparkBurst(C.x, C.y, ["#fbbf24", "#e2e8f0", "#c084fc"], 22, 100);
 if (slot && slot.isConnected) {
 const r = slot.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
 shock(cx, cy, "#fbbf24", 150);
 sparkBurst(cx, cy, ["#ffffff", "#fde047", "#a855f7"], 26, 110);
 if (slot.animate) await slot.animate([
 { transform: "scale(1) rotateY(0deg)", filter: "brightness(1)" },
 { transform: "scale(1.22) rotateY(90deg)", filter: "brightness(2.8) drop-shadow(0 0 24px #fbbf24)" }
 ], { duration: 220, easing: "ease-in" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 const ne = cardEl(clonedCard, act);
 ne.classList.add("gold");
 const vEl = ne.querySelector(".sn-value, .v");
 if (vEl) vEl.innerHTML = cardLabel(clonedCard, P[act].hp) + " ×1.25";
 slot.replaceWith(ne);
 T[act].e = ne;
 if (ne.animate) await ne.animate([
 { transform: "scale(1.22) rotateY(-90deg)", filter: "brightness(2.5)" },
 { transform: "scale(1) rotateY(0deg)", filter: "brightness(1)" }
 ], { duration: 240, easing: "ease-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 }
 pop(act, `КОПІЯ ×1.25: ${cardName(clonedCard)}`, "#fde047");
 await sl(260);
}

SVG_IC.n = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_n_au" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffbeb" stop-opacity="0.92"/><stop offset="55%" stop-color="#facc15" stop-opacity="0.45"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient><radialGradient id="dc_n_sn" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#fde047"/><stop offset="100%" stop-color="#d97706"/></radialGradient><linearGradient id="dc_n_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><circle cx="18" cy="18" r="16" fill="url(#dc_n_au)"/><g class="ic-spin"><polygon points="18,1.8 19.8,7.8 16.2,7.8" fill="url(#dc_n_gd)" stroke="#fffbeb" stroke-width="0.65" stroke-linejoin="round"/><polygon points="18,34.2 19.8,28.2 16.2,28.2" fill="url(#dc_n_gd)" stroke="#fffbeb" stroke-width="0.65" stroke-linejoin="round"/><polygon points="1.8,18 7.8,16.2 7.8,19.8" fill="url(#dc_n_gd)" stroke="#fffbeb" stroke-width="0.65" stroke-linejoin="round"/><polygon points="34.2,18 28.2,16.2 28.2,19.8" fill="url(#dc_n_gd)" stroke="#fffbeb" stroke-width="0.65" stroke-linejoin="round"/><path d="M6.6 6.6L10.4 10.4M29.4 6.6L25.6 10.4M6.6 29.4L10.4 25.6M29.4 29.4L25.6 25.6" stroke="#fde047" stroke-width="1.9" stroke-linecap="round"/></g><circle cx="18" cy="18" r="9.6" fill="none" stroke="url(#dc_n_gd)" stroke-width="1.5"/><circle class="ic-pulse" cx="18" cy="18" r="7.4" fill="url(#dc_n_sn)" stroke="#ffffff" stroke-width="1.25"/><path d="M12.6 18C14.8 15.2 21.2 15.2 23.4 18C21.2 20.8 14.8 20.8 12.6 18Z" fill="#78350f" fill-opacity="0.28" stroke="#92400e" stroke-width="1" stroke-linejoin="round"/><circle cx="18" cy="18" r="2.2" fill="#fffbeb" stroke="#d97706" stroke-width="0.8"/></svg>`;
if (!SVG_IC.q) SVG_IC.q = `<svg viewBox="0 0 36 36"><defs><radialGradient id="mdE" cx=".4" cy=".4" r=".65"><stop offset="0" stop-color="#d1fae5"/><stop offset=".55" stop-color="#34d399"/><stop offset="1" stop-color="#064e3b"/></radialGradient></defs><ellipse cx="18" cy="18" rx="15" ry="11" fill="#3f3f46" stroke="#71717a" stroke-width="1.4"/><path d="M5 18c2-3 6-3 8 0M23 18c2-3 6-3 8 0" stroke="#71717a" stroke-width="1" opacity=".6" fill="none"/><ellipse cx="18" cy="18" rx="10" ry="7.2" fill="url(#mdE)" stroke="#022c22" stroke-width="1"/><ellipse class="ic-pupil" cx="18" cy="18" rx="2.1" ry="6.4" fill="#022c22"/><g class="ic-sway" stroke="#4ade80" stroke-width="1.1" fill="none" opacity=".85"><path d="M3 11q4 2 2 7M33 11q-4 2-2 7M4 25q4-1 3-6M32 25q-4-1-3-6"/></g></svg>`;
SVG_IC.y = `<svg class="ic-chill" viewBox="0 0 36 36"><defs><linearGradient id="dc_y_ic" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></linearGradient><linearGradient id="dc_y_sd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient></defs><polygon points="18,2 24.4,13.2 20.6,29.6 18,34.4 15.4,29.6 11.6,13.2" fill="url(#dc_y_ic)" stroke="#f0f9ff" stroke-width="1.35" stroke-linejoin="round"/><polygon points="18,2 24.4,13.2 20.6,29.6 18,34.4" fill="url(#dc_y_sd)" fill-opacity="0.48"/><path d="M18 4.4V31.6M13.2 13.6L18 16.4L22.8 13.6" fill="none" stroke="#ffffff" stroke-width="1.15" opacity="0.88" stroke-linecap="round"/><polygon points="7.4,12.2 11.4,15.6 9.8,20.4 6.2,17.2" fill="#7dd3fc" fill-opacity="0.72" stroke="#e0f2fe" stroke-width="0.9" stroke-linejoin="round"/><polygon points="28.6,12.2 24.6,15.6 26.2,20.4 29.8,17.2" fill="#38bdf8" fill-opacity="0.72" stroke="#e0f2fe" stroke-width="0.9" stroke-linejoin="round"/><g class="ic-spark" stroke="#bae6fd" stroke-width="1.3" stroke-linecap="round"><path d="M8.5 7.5L11.5 10.5M27.5 7.5L24.5 10.5M10.5 27.5L12.8 24.5M25.5 27.5L23.2 24.5"/></g></svg>`;

async function sunFx(act, onClean, onHeal) {
 const myGame = gameId;
 const C = seatC(act), cx = C.x, cy = C.y;
 const pl = $("p" + act);
 const mk = css => { const e = document.createElement("div"); e.style.cssText = css; (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(e); if (window.MatchCleanup) MatchCleanup.trackVfx(e); return e; };
 const fa = (e, fr, o) => e.animate ? e.animate(fr, Object.assign({ fill: "forwards" }, o)).finished.catch(() => {}) : sl(o.duration);
 const amb = mk("position:fixed;inset:0;z-index:55;pointer-events:none;opacity:0;background:radial-gradient(circle at " + cx + "px " + cy + "px, rgba(253,224,71,.25) 0, rgba(120,53,15,.35) 45%, rgba(30,10,0,.7) 100%)");
 const beamW = 150, beamH = cy + 50;
 const beam = mk(`position:fixed;left:${cx - beamW / 2}px;top:0;width:${beamW}px;height:${beamH}px;z-index:70;pointer-events:none;transform-origin:50% 0;opacity:0;background:linear-gradient(to bottom, rgba(255,255,255,.9), rgba(250,204,21,.65) 60%, transparent);clip-path:polygon(38% 0, 62% 0, 100% 100%, 0 100%);filter:blur(1px) drop-shadow(0 0 18px #fde047)`);
 const core = mk(`position:fixed;left:${cx - 26}px;top:0;width:52px;height:${beamH}px;z-index:71;pointer-events:none;opacity:0;background:linear-gradient(to bottom, rgba(255,255,255,.95), rgba(255,247,200,.5) 70%, transparent);filter:blur(4px)`);
 bell();
 fa(amb, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
 fa(core, [{ opacity: 0, transform: "scaleX(.2)" }, { opacity: .95, transform: "scaleX(1)" }], { duration: 420, easing: "ease-out" });
 const dustFn = () => sparkBurst(cx + (Math.random() - .5) * 90, cy - 50 + Math.random() * 90, ["#fde047", "#fff7ae", "#fbbf24"], 4, 40);
 const dust = window.MatchCleanup ? MatchCleanup.setInterval(dustFn, 80) : setInterval(dustFn, 80);
 await fa(beam, [{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
 if (myGame !== gameId) return;
 if (pl && pl.animate) pl.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.7) saturate(1.2)" }, { filter: "brightness(1.15)" }], { duration: 450 });
 shock(cx, cy, "#facc15", 160); ring(cx, cy, "#fde047", 120);
 const chips = pl ? Array.from(pl.querySelectorAll(".st.pz, .st.bn, .st.fz, .st.wk, .st.ib, .st.hb, .st.sl, .st.rh, .st.ds, .st.sc")) : [];
 chips.forEach(ch => {
 const r = ch.getBoundingClientRect();
 if (ch.animate) ch.animate([{ filter: "brightness(1)", opacity: 1, transform: "scale(1)" }, { filter: "brightness(4)", opacity: 1, transform: "scale(1.4)", offset: .5 }, { filter: "brightness(6)", opacity: 0, transform: "scale(.4)" }], { duration: 260, fill: "forwards" });
 sparkBurst(r.left + r.width / 2, r.top + r.height / 2, ["#fff", "#fde047", "#fbbf24"], 12, 70);
 });
 snd("shatter");
 pop(act, "ОЧИЩЕННЯ", "#fde047");
 onClean();
 await sl(250);
 if (myGame !== gameId) return;
 if (window.MatchCleanup) MatchCleanup.clearInterval(dust); else clearInterval(dust);
 fa(core, [{ opacity: .95 }, { opacity: 0 }], { duration: 320 });
 fa(amb, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
 if (pl && pl.animate) pl.animate([{ filter: "drop-shadow(0 0 0px #fde047)" }, { filter: "brightness(1.3) drop-shadow(0 0 20px #fde047)" }, { filter: "drop-shadow(0 0 0px #fde047)" }], { duration: 480 });
 onHeal();
 sparkBurst(cx, cy, ["#fde047", "#4ade80", "#fff7ae"], 22, 90);
 await fa(beam, [{ transform: "scaleX(1)", opacity: 1 }, { transform: "scaleX(.15)", opacity: 0 }], { duration: 360, easing: "ease-in" });
 if (myGame !== gameId) return;
 [amb, beam, core].forEach(e => e.remove());
}

function thornAuraSvg(w, h, uid) {
 const pad = 16, W = w + pad * 2, H = h + pad * 2, cx = W / 2;
 const defs = `<defs><linearGradient id="taS${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050506"/><stop offset=".3" stop-color="#3f3f46"/><stop offset=".48" stop-color="#b4b4be"/><stop offset=".66" stop-color="#27272a"/><stop offset="1" stop-color="#050506"/></linearGradient></defs>`;
 const isMob = w <= 86;
 const shieldW = isMob ? 80 : 92;
 const shieldTop = isMob ? 14 : 16;
 const shieldH = Math.max(60, h - shieldTop);
 const hw = shieldW * 0.5 - 1;
 const topY = pad + shieldTop + shieldH * (1 / 98);
 const shoulderY = pad + shieldTop + shieldH * (10 / 98);
 const hipY = pad + shieldTop + shieldH * (73 / 98);
 const tipY = pad + shieldTop + shieldH * (96 / 98);
 const pts = [
  [cx, topY], [cx + hw - 8, topY], [cx + hw, shoulderY],
  [cx + hw, (shoulderY + hipY) * 0.5], [cx + hw, hipY],
  [cx + hw * 0.5, (hipY + tipY) * 0.5], [cx, tipY],
  [cx - hw * 0.5, (hipY + tipY) * 0.5], [cx - hw, hipY],
  [cx - hw, (shoulderY + hipY) * 0.5], [cx - hw, shoulderY], [cx - hw + 8, topY]
 ];
 const segs = [];
 let totalLen = 0;
 for (let s = 0; s < pts.length; s++) {
  const p1 = pts[s], p2 = pts[(s + 1) % pts.length];
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  const l = Math.hypot(dx, dy) || 1;
  segs.push({ p1, p2, l, nx: dy / l, ny: -dx / l, start: totalLen });
  totalLen += l;
 }
 const perim = (u, off) => {
  const target = ((u % 1) + 1) % 1 * totalLen;
  let seg = segs[segs.length - 1];
  for (let s = 0; s < segs.length; s++) {
   if (target <= segs[s].start + segs[s].l) { seg = segs[s]; break; }
  }
  const t = Math.min(1, Math.max(0, (target - seg.start) / seg.l));
  const bx = seg.p1[0] + (seg.p2[0] - seg.p1[0]) * t;
  const by = seg.p1[1] + (seg.p2[1] - seg.p1[1]) * t;
  return [bx + seg.nx * off, by + seg.ny * off, Math.atan2(seg.ny, seg.nx)];
 };
 let body = "", spk = "";
 [{ wv: 6, ph: 0, w: 3.0 }, { wv: 6, ph: Math.PI, w: 2.6 }, { wv: 9, ph: 1.1, w: 1.8 }].forEach((vn, k) => {
  let d = "";
  const N = 96;
  for (let j = 0; j <= N; j++) {
   const u = j / N;
   const wave = Math.sin(u * vn.wv * 2 * Math.PI + vn.ph) * 1.25;
   const [x, y, ang] = perim(u, wave);
   d += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
   if (k < 2 && j % 8 === k * 4 && j < N) {
    const deg = ((ang * 180 / Math.PI) + 360) % 360;
    if (deg > 245 && deg < 295) continue;
    const slen = 5.0 + (j % 3) * 1.3, spread = (k ? 0.14 : -0.14);
    const sa = ang + spread;
    const tx = x + Math.cos(sa) * slen, ty = y + Math.sin(sa) * slen;
    const px = Math.cos(sa + 1.57) * 1.35, py = Math.sin(sa + 1.57) * 1.35;
    spk += `<polygon points="${(x + px).toFixed(1)},${(y + py).toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${(x - px).toFixed(1)},${(y - py).toFixed(1)}" fill="#18181b" stroke="#fb7185" stroke-width="0.85"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="1.1" fill="#fb7185"/>`;
   }
  }
  body += `<path d="${d}Z" stroke="#050506" stroke-width="${vn.w + 1.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}Z" stroke="url(#taS${uid})" stroke-width="${vn.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path pathLength="1" d="${d}Z" stroke="#71717a" stroke-width="${vn.w * .34}" fill="none" style="stroke-dasharray:.014 .014"/><path class="rl" d="${d}Z" stroke="#e11d48" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
 });
 return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${body}<g class="sg">${spk}</g></svg>`;
}
function syncThornAura(i, p, e) {
 const on = p.alive && p.thorn > 0; let ta = e.querySelector(".ta:not([data-off])");
 if (on && !ta) {
 const w = e.offsetWidth || 96, h = e.offsetHeight || 112;
 ta = document.createElement("div"); ta.className = "ta";
 ta.innerHTML = thornAuraSvg(w, h, i); e.appendChild(ta);
 if (ta.animate) ta.animate([{ opacity: 0, transform: "translate(-50%, -50%) scale(.9)" }, { opacity: 1, transform: "translate(-50%, -50%) scale(1)" }], { duration: 320, easing: "ease-out" });
 } else if (!on && ta) {
 ta.dataset.off = 1;
 const C = seatC(i);
 sparkBurst(C.x, C.y, ["#e11d48", "#fb7185", "#71717a", "#27272a"], 22, 95);
 burst(i, "#e11d48"); burst(i, "#991b1b");
 if (ta.animate) ta.animate([{ opacity: 1, transform: "translate(-50%, -50%) scale(1)", filter: "brightness(1.8) drop-shadow(0 0 18px #fb7185)" }, { opacity: 0, transform: "translate(-50%, -50%) scale(1.12)", filter: "brightness(.6)" }], { duration: 420, easing: "ease-out" }).finished.then(() => ta.remove(), () => ta.remove()); else ta.remove();
 }
}

function turtleShellAuraSvg(uid) {
 const shieldPath = "M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z";
 const innerPath = "M 12,4 H 80 A 7,7 0 0 1 88,11 V 71.2 L 46,92.5 L 4,71.2 V 11 A 7,7 0 0 1 12,4 Z";
 return `<svg viewBox="0 0 92 98" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible">
 <defs>
 <clipPath id="shClip${uid}"><path d="${shieldPath}"/></clipPath>
 <linearGradient id="shDome${uid}" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.34"/>
 <stop offset="48%" stop-color="#0284c7" stop-opacity="0.16"/>
 <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.42"/>
 </linearGradient>
 <linearGradient id="shRim${uid}" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0%" stop-color="#e0f2fe"/>
 <stop offset="50%" stop-color="#38bdf8"/>
 <stop offset="100%" stop-color="#0284c7"/>
 </linearGradient>
 <pattern id="shHex${uid}" width="18" height="15.6" patternUnits="userSpaceOnUse">
 <polygon points="9,1 17,5 17,11.5 9,14.8 1,11.5 1,5" fill="none" stroke="#7dd3fc" stroke-width="0.85" stroke-opacity="0.48"/>
 </pattern>
 </defs>
 <g clip-path="url(#shClip${uid})">
 <path d="${shieldPath}" fill="url(#shDome${uid})"/>
 <path d="${shieldPath}" fill="url(#shHex${uid})" opacity="0.82"/>
 <g fill="none" stroke="#bae6fd" stroke-linecap="round" opacity="0.58">
 <polygon points="46,28 65,39 65,61 46,72 27,61 27,39" stroke-width="1.2" stroke-dasharray="4 3"/>
 <line x1="46" y1="1" x2="46" y2="28" stroke-width="1.2"/>
 <line x1="46" y1="72" x2="46" y2="96" stroke-width="1.2"/>
 <line x1="91" y1="28" x2="65" y2="39" stroke-width="1.1"/>
 <line x1="1" y1="28" x2="27" y2="39" stroke-width="1.1"/>
 <line x1="91" y1="73" x2="65" y2="61" stroke-width="1.1"/>
 <line x1="1" y1="73" x2="27" y2="61" stroke-width="1.1"/>
 </g>
 </g>
 <path d="${shieldPath}" fill="none" stroke="url(#shRim${uid})" stroke-width="2.4" stroke-linejoin="round"/>
 <path class="sh-ring" d="${innerPath}" fill="none" stroke="#bae6fd" stroke-width="1.2" stroke-linejoin="round" opacity="0.88"/>
 </svg>`;
}
function syncShellAura(i, p, e) {
 const on = p.alive && p.shellDef > 0;
 let sh = e.querySelector(".shell-aura:not([data-off])");
 if (on && !sh) {
 sh = document.createElement("div");
 sh.className = "shell-aura";
 sh.innerHTML = turtleShellAuraSvg(i);
 e.appendChild(sh);
 if (sh.animate) sh.animate([{ opacity: 0, transform: "translateX(-50%) scale(0.86)" }, { opacity: 1, transform: "translateX(-50%) scale(1)" }], { duration: 340, easing: "cubic-bezier(.2,1.35,.4,1)" });
 } else if (!on && sh) {
 sh.dataset.off = 1;
 const C = seatC(i);
 sparkBurst(C.x, C.y, ["#38bdf8", "#7dd3fc", "#e0f2fe", "#0284c7"], 22, 105);
 ring(C.x, C.y, "#38bdf8", 150);
 if (sh.animate) sh.animate([{ opacity: 1, transform: "translateX(-50%) scale(1)", filter: "brightness(1.8)" }, { opacity: 0, transform: "translateX(-50%) scale(1.12)", filter: "brightness(0.7)" }], { duration: 340, easing: "ease-out" }).finished.then(() => sh.remove(), () => sh.remove());
 else sh.remove();
 }
}

function stoneSkinAuraSvg(uid) {
 const shieldPath = "M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z";
 const innerPath = "M 12,4 H 80 A 7,7 0 0 1 88,11 V 71.2 L 46,92.5 L 4,71.2 V 11 A 7,7 0 0 1 12,4 Z";
 const safeId = String(uid).replace(/[^a-zA-Z0-9_-]/g, "");
 const gBase = `golem-stone-grad-${safeId}`;
 const gFacet = `golem-stone-facet-${safeId}`;
 const gDark = `golem-stone-dark-${safeId}`;
 const gLava = `golem-lava-grad-${safeId}`;
 const gRim = `golem-stone-rim-${safeId}`;
 const fGlow = `golem-lava-glow-${safeId}`;
 const cClip = `golem-stone-clip-${safeId}`;
 return `<svg viewBox="0 0 92 98" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible">
 <defs>
  <clipPath id="${cClip}"><path d="${shieldPath}"/></clipPath>
  <linearGradient id="${gBase}" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0%" stop-color="#3a3634"/>
   <stop offset="52%" stop-color="#262423"/>
   <stop offset="100%" stop-color="#181615"/>
  </linearGradient>
  <linearGradient id="${gFacet}" x1="0" y1="0" x2="0.8" y2="1">
   <stop offset="0%" stop-color="#4e4946"/>
   <stop offset="60%" stop-color="#3a3634"/>
   <stop offset="100%" stop-color="#262423"/>
  </linearGradient>
  <linearGradient id="${gDark}" x1="0" y1="1" x2="1" y2="0">
   <stop offset="0%" stop-color="#181615"/>
   <stop offset="55%" stop-color="#262423"/>
   <stop offset="100%" stop-color="#3a3634"/>
  </linearGradient>
  <linearGradient id="${gLava}" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0%" stop-color="#ff944d"/>
   <stop offset="50%" stop-color="#ff5a36"/>
   <stop offset="100%" stop-color="#e03e1a"/>
  </linearGradient>
  <linearGradient id="${gRim}" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0%" stop-color="#ff944d"/>
   <stop offset="50%" stop-color="#ff5a36"/>
   <stop offset="100%" stop-color="#c2410c"/>
  </linearGradient>
  <filter id="${fGlow}" x="-22%" y="-22%" width="144%" height="144%">
   <feGaussianBlur stdDeviation="1.5" result="blur"/>
   <feMerge>
    <feMergeNode in="blur"/>
    <feMergeNode in="SourceGraphic"/>
   </feMerge>
  </filter>
 </defs>
 <g clip-path="url(#${cClip})">
  <path d="${shieldPath}" fill="url(#${gBase})" opacity="0.96"/>
  <polygon points="1,1 36,1 28,22 14,32 1,26" fill="url(#${gFacet})" stroke="#181615" stroke-width="1"/>
  <polygon points="91,1 56,1 64,22 78,32 91,26" fill="url(#${gFacet})" stroke="#181615" stroke-width="1"/>
  <polygon points="1,26 14,32 18,58 7,71 1,73" fill="url(#${gDark})" stroke="#181615" stroke-width="1"/>
  <polygon points="91,26 78,32 74,58 85,71 91,73" fill="url(#${gDark})" stroke="#181615" stroke-width="1"/>
  <polygon points="7,71 26,64 46,74 46,96 1,73" fill="url(#${gFacet})" stroke="#181615" stroke-width="1"/>
  <polygon points="85,71 66,64 46,74 46,96 91,73" fill="url(#${gDark})" stroke="#181615" stroke-width="1"/>
  <polygon points="28,22 64,22 74,58 46,74 18,58" fill="url(#${gBase})" opacity="0.88"/>
  <polyline points="3,10 14,32 7,71" fill="none" stroke="#4e4946" stroke-width="1.2" opacity="0.85"/>
  <polyline points="89,10 78,32 85,71" fill="none" stroke="#4e4946" stroke-width="1.2" opacity="0.72"/>
  <polyline points="12,75 46,93 80,75" fill="none" stroke="#4e4946" stroke-width="1.3" opacity="0.8"/>
  <g class="ss-cracks" filter="url(#${fGlow})" fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="M 46,3 L 43,18 L 49,30 L 44,52 L 48,73 L 46,94" stroke="url(#${gLava})" stroke-width="2.1"/>
   <path d="M 4,14 L 16,28 L 12,46 L 22,60 L 10,72" stroke="url(#${gLava})" stroke-width="1.75"/>
   <path d="M 88,14 L 76,28 L 80,46 L 70,60 L 82,72" stroke="url(#${gLava})" stroke-width="1.75"/>
   <path d="M 22,60 L 35,70 L 46,74 L 58,70 L 70,60" stroke="#ff5a36" stroke-width="1.5"/>
   <path d="M 18,80 L 32,82 L 46,91 M 74,80 L 60,82 L 46,91" stroke="#ff944d" stroke-width="1.55"/>
   <path d="M 46,74 L 46,93 M 16,28 L 12,46 M 76,28 L 80,46" stroke="#ffd8a8" stroke-width="0.75" opacity="0.9"/>
  </g>
 </g>
 <path d="${shieldPath}" fill="none" stroke="url(#${gRim})" stroke-width="2.3" stroke-linejoin="round"/>
 <path d="${innerPath}" fill="none" stroke="#4e4946" stroke-width="1" stroke-linejoin="round" opacity="0.75"/>
</svg>`;
}

function stoneSkinCrumbleFx(i) {
 const C = seatC(i);
 const colors = ["#262423", "#3a3634", "#4e4946", "#ff5a36", "#ff944d"];
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if (reduce || document.body.classList.contains("gfx-perf")) return;
 for (let k = 0; k < 8; k++) {
  const shard = document.createElement("div");
  const sz = 5 + (k % 4) * 2;
  const ox = (k - 3.5) * 11 + (Math.random() - 0.5) * 10;
  const oy = (Math.random() - 0.3) * 24;
  const col = k < 5 ? colors[k % 3] : colors[3 + (k % 2)];
  shard.style.cssText = `position:fixed;left:${C.x + ox}px;top:${C.y + oy}px;width:${sz}px;height:${sz}px;background:${col};clip-path:polygon(15% 0%,100% 25%,80% 100%,0% 75%);z-index:76;pointer-events:none;border:1px solid rgba(255,90,54,0.45);`;
  document.body.appendChild(shard);
  const dx = ox * 0.45 + (Math.random() - 0.5) * 18;
  const dy = 26 + Math.random() * 26;
  const rot = (Math.random() - 0.5) * 140;
  if (shard.animate) {
   shard.animate([
    { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 0.95 },
    { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(0.55)`, opacity: 0 }
   ], { duration: 300, easing: "ease-in" }).finished.then(() => shard.remove(), () => shard.remove());
  } else {
   shard.remove();
  }
 }
}

function syncStoneSkinAura(i, p, e) {
 const on = !!(p && p.alive && p.stoneSkinRounds > 0);
 let st = e.querySelector(".stone-skin-aura:not([data-off])");
 if (on && !st) {
  st = document.createElement("div");
  st.className = "stone-skin-aura";
  const roleKey = i === 0 ? "player" : `enemy-${i}`;
  st.innerHTML = stoneSkinAuraSvg(roleKey);
  e.appendChild(st);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && st.animate) {
   st.animate([
    { opacity: 0, transform: "translateX(-50%) scale(1.25)", filter: "brightness(1.65) drop-shadow(0 0 14px #ff5a36)" },
    { opacity: 1, transform: "translateX(-50%) scale(0.97)", filter: "brightness(1.15) drop-shadow(0 0 8px #ff5a36)", offset: 0.65 },
    { opacity: 1, transform: "translateX(-50%) scale(1)", filter: "brightness(1) drop-shadow(0 0 6px rgba(255,90,54,0.65))" }
   ], { duration: 400, easing: "cubic-bezier(0.22, 1.28, 0.36, 1)" });
  }
  const shieldEl = e.querySelector(".pl-banner-shield");
  if (!reduce && shieldEl && shieldEl.animate) {
   shieldEl.animate([
    { transform: "translateX(-50%) translate(0, 0)" },
    { transform: "translateX(-50%) translate(-3px, 1px)", offset: 0.25 },
    { transform: "translateX(-50%) translate(3px, -1px)", offset: 0.5 },
    { transform: "translateX(-50%) translate(-2px, 1px)", offset: 0.75 },
    { transform: "translateX(-50%) translate(0, 0)" }
   ], { duration: 280, easing: "ease-out" });
  }
  const C = seatC(i);
  sparkBurst(C.x, C.y, ["#ff5a36", "#ff944d", "#ffd8a8", "#4e4946"], 16, 82);
 } else if (!on && st) {
  st.dataset.off = "1";
  stoneSkinCrumbleFx(i);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && st.animate) {
   st.animate([
    { opacity: 1, transform: "translateX(-50%) translateY(0) scale(1)", filter: "brightness(1.35)" },
    { opacity: 0, transform: "translateX(-50%) translateY(12px) scale(0.92)", filter: "brightness(0.6)" }
   ], { duration: 300, easing: "ease-in" }).finished.then(() => st.remove(), () => st.remove());
  } else {
   st.remove();
  }
 }
}

function stoneSkinHitFx(defIdx) {
 const e = $("p" + defIdx);
 if (!e) return;
 const st = e.querySelector(".stone-skin-aura:not([data-off])");
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if (st && !reduce && st.animate) {
  st.animate([
   { transform: "translateX(-50%) scale(1.07)", filter: "brightness(1.95) drop-shadow(0 0 16px #ff5a36)" },
   { transform: "translateX(-50%) scale(1)", filter: "brightness(1) drop-shadow(0 0 6px rgba(255,90,54,0.65))" }
  ], { duration: 320, easing: "ease-out" });
 }
 const C = seatC(defIdx);
 sparkBurst(C.x, C.y, ["#ff5a36", "#ff944d", "#ffd8a8"], 10, 65);
}

function clearGhosts() {
 document.querySelectorAll(".pl .gh, .pl .gt").forEach(x => { x.style.display = "none"; });
 document.querySelectorAll(".pl .hp-ghost-arc").forEach(a => { a.style.opacity = "0"; });
}
function setGhost(i, amt, kind, label) {
 const e = $("p" + i); if (!e || !P[i]) return;
 const maxH = P[i].maxHp || 100;
 const hp = Math.max(0, P[i].hp);
 const w = kind === "heal" ? Math.min(amt, maxH - hp) : Math.min(amt, hp);
 if (w <= 0) return;
 const arcLen = 169.65;
 const ghArc = e.querySelector(".hp-ghost-arc");
 if (ghArc) {
  const startHp = kind === "heal" ? hp : (hp - w);
  const startLen = (startHp / maxH) * arcLen;
  const spanLen = (w / maxH) * arcLen;
  ghArc.setAttribute("stroke", kind === "heal" ? "#4ade80" : kind === "pz" ? "#a3e635" : "#ff3b3b");
  ghArc.setAttribute("stroke-dasharray", `${spanLen.toFixed(1)} 226.2`);
  ghArc.setAttribute("stroke-dashoffset", (-startLen).toFixed(1));
  ghArc.style.opacity = "0.92";
 }
 const g = e.querySelector(".gh"), t = e.querySelector(".gt"); if (!g || !t) return;
 const lPct = ((kind === "heal" ? hp : hp - w) / maxH) * 100;
 const wPct = (w / maxH) * 100;
 const k = kind === "heal" ? " heal" : kind === "pz" ? " pz" : "";
 g.className = "gh" + k; g.style.display = "block"; g.style.left = lPct + "%"; g.style.width = wPct + "%";
 t.className = "gt" + k; t.textContent = label; t.style.display = "block";
 t.style.left = Math.max(16, Math.min(84, lPct + wPct / 2)) + "%";
}
function ghostFlash(i, v) {
 const e = $("p" + i); if (!e || !P[i]) return;
 const f = e.querySelector(".gf"); if (!f) return;
 const hp = P[i].hp, l = Math.max(0, hp), lost = Math.min(100, hp + v) - l;
 if (lost <= 0) return;
 f.style.left = l + "%"; f.style.width = lost + "%";
 f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
 MatchCleanup.clearTimeout(f._t); f._t = MatchCleanup.setTimeout(() => f.classList.remove("on"), 1050);
}
function previewCard(c) {
 clearGhosts();
 if (!P[0] || !P[0].alive || CU.a < 0 || CU.d < 0) return;
 const foe = CU.a === 0 ? CU.d : CU.a;
 if (foe < 0 || !P[foe] || !P[foe].alive) return;
 if ((P[0].frost || P[0].specFreeze > 0) && isSp(c.t)) return;
 if (c.pz > 0 || c.twLock > 0) return;
 const k = P[0].frost ? .5 : 1;
 if (c.t === "N") {
  const average = Math.max(1, Math.round((P[0].hp + P[foe].hp) / 2));
  for (const i of [0, foe]) {
   const delta = average - P[i].hp;
   if (delta) setGhost(i, Math.abs(delta), delta > 0 ? "heal" : "dmg", (delta > 0 ? "+" : "−") + Math.abs(delta));
  }
  return;
 }
 const fgMult = (P[0].forgeBuff > 0 && c.t !== "f") ? 1.25 : 1;
 if (c.t === "C") {
 const minD = dmgAmt(Math.ceil((5 + (c.b || 0)) * fgMult * k), c), maxD = dmgAmt(Math.ceil((35 + (c.b || 0)) * fgMult * k), c);
 setGhost(foe, maxD, "dmg", `−${minD}..${maxD}`);
 } else if (c.t === "Ч") {
 const minD = dmgAmt(Math.ceil((10 + (c.b || 0)) * fgMult * k), c), maxD = dmgAmt(Math.ceil((28 + (c.b || 0)) * fgMult * k), c);
 setGhost(foe, maxD, "dmg", `−${minD}–${maxD}`);
 } else if (c.t === "Є") {
 const minD = dmgAmt(Math.ceil((25 + (c.b || 0)) * fgMult * k), c), maxD = dmgAmt(Math.ceil((45 + (c.b || 0)) * fgMult * k), c);
 setGhost(foe, maxD, "dmg", `−${minD}–${maxD}`);
 }
 if ("dfvzxukboaqyjlDACSPWGLEIJMOQRUVXYZ790αβγδεζηθικλμνξωΧБДГПЦЖШЮФЙИЩЯЇЛҐНАТ".includes(c.t)) {
 let v = val(c, P[0].hp, P[0].maxHp);
 if (c.t === "Н" && P[foe].hp > P[0].hp) v += 6;
 if (c.t === "Т") {
  if (P[foe].hp <= P[0].hp) v += 15;
  else if (!P[0].noHeal) {
   const amount = healAmt(14, c);
   setGhost(0, amount, P[0].revHeal ? "dmg" : "heal", (P[0].revHeal ? "−" : "+") + amount);
  }
 }
 if (c.t === "Ф" && P[0].hp < 40) v += 7;
 if (c.t === "Й") {
  const det = (P[foe].fx || []).filter(f => f.t === "p" || f.t === "bld").reduce((s, f) => s + (f.left || 0) * (f.v || 0) * 2, 0);
  v += det;
 }
 if (c.t === "И") v += Math.min(12, P[0].lastRoundDmgTaken || 0);
 if (c.t === "Щ") {
  const foeH = (P[foe].hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  const myH = (P[0].hand || []).filter(x => HEAL_CARDS.includes(x.t)).length;
  if (foeH > myH) v += 10;
 }
 if (c.t === "Я") v += Math.min(15, (P[foe].cardsPlayedCount || 0) * 5);
 if (c.t === "П" && ((CU.tar ? CU.d : CU.a) === 0)) v += 3;
 if (c.t === "Ж" && (P[foe].shellDef > 0 || (P[foe].relicShield || 0) + (P[foe].tempShield || 0) > 0 || P[foe].thorn > 0 || P[foe].stoneSkinRounds > 0)) v += 3;
 if (c.t === "j" && ((CU.tar ? CU.a : CU.d) === 0)) v += 7;
 if (c.t === "D" && P[foe].hp > 80) v += 6;
 if (c.t === "Q" && hasAnyDebuff(P[foe])) v += 6;
 if (c.t === "W" && P[0].tookPrevDmg) v += 7;
 if (c.t === "L" && P[0].hp < 50) v += 8;
 if (c.t === "7" && P[foe].hp > P[0].hp) v += Math.min(14, Math.floor((P[foe].hp - P[0].hp) / 2));
 if (c.t === "ζ" && !hasAnyStatus(P[foe])) v += 4;
 if (c.t === "θ" && P[foe].hp <= 40) v += 8;
 if (c.t === "κ" && P[0].hp <= 50) v += 10;
 if (c.t === "ν" && (P[foe].healedInMatch || (P[foe].fx || []).some(f => f.t === "g"))) v += 8;
 if (c.t === "ξ") {
   const stCnt = Object.keys(EFFECT_DEFS).filter(key => EFFECT_DEFS[key].active(P[foe])).length + (P[foe].relicShield > 0 ? 1 : 0);
   if (stCnt >= 2) v += 15;
 }
 if (c.t === "x" && P[foe].hp <= 30) v = Math.max(1, Math.round((65 + (c.b || 0)) * (c.twNerf || 1)));
 if (P[0].valkyrieBuff > 0 && v > 0) v += P[0].valkyrieBuff;
 if (fgMult > 1 && v > 0) v = Math.ceil(v * fgMult);
 if (typeof hasRelic === "function") {
   if (hasRelic(0, "whetstone_ares") && c.r <= 1 && v > 0) v += 4;
   if (hasRelic(0, "blood_altar") && c.r >= 3 && v > 0) v += 12;
   if (hasRelic(0, "depth_silence") && ((CU.tar ? CU.a : CU.d) === 0) && v > 0) v += 6;
   if (hasRelic(0, "seal_berserk") && P[0].hp < 40 && v > 0) v = Math.round(v * 1.35);
 }
 const effK = (c.t === "η") ? 1 : k;
 v = dmgAmt(Math.round(v * effK), c);
 const charonExecPrev = (c.t === "ω" && P[foe].hp <= 35);
 if (P[foe].stoneSkinRounds > 0 && v > 0 && c.t !== "Χ" && !charonExecPrev) v = Math.max(0, v - 5);
 if (P[foe].shellDef > 0 && v > 0 && c.t !== "ξ" && c.t !== "Χ" && !charonExecPrev) v = Math.round(v * 0.75);
 if (c.t === "λ" && hasAnyDebuff(P[foe])) v += 12;
 if (charonExecPrev) v = Math.max(v, P[foe].hp);
 setGhost(foe, v, "dmg", c.t === "А" && CU.d === 0 ? "−" + v + " / −" + (v + dmgAmt(10, c)) : charonExecPrev ? "СТРАТА" : (c.t === "Χ" ? `−${v} (×3)` : ("−" + v + (v >= P[foe].hp ? " " : ""))));
 if (c.t === "x" && v >= P[foe].hp) setGhost(0, healAmt(15, c), "heal", `+${healAmt(15, c)} ЖНИВА`);
 if (c.t === "μ") setGhost(0, 8, "dmg", "−8 ВІДДАЧА");
 }
 if (isColosseumHex(c, P[0].hp)) {
 let hd = dmgAmt(Math.round(colosseumHexDmg(c, P[0].hp) * k), c);
 if (P[foe].stoneSkinRounds > 0 && hd > 0) hd = Math.max(0, hd - 5);
 if (P[foe].shellDef > 0 && hd > 0) hd = Math.round(hd * 0.75);
 setGhost(foe, hd, "dmg", `−${hd}` + (hd >= P[foe].hp ? " " : ""));
 } else if ("hHF1234568TBKtnrπρστυφχψΓΔΦΩбгджзийлмпфцчшще".includes(c.t)) {
 let v = val(c, P[0].hp, P[0].maxHp);
 if (c.t === "H" && P[0].hp < 40) v += 8;
 if (c.t === "6" && P[0].hp < 30) v += 7;
 if (c.t === "F" && !hasAnyDebuff(P[0])) v += 5;
 if (c.t === "τ" && !P[0].healedInMatch) v += 6;
 if (c.t === "υ" && P[0].hp < P[foe].hp) v += 7;
 if (c.t === "φ" && (P[foe].lastHeal || 0) > 0) v += Math.min(10, Math.round(P[foe].lastHeal * 0.25));
 if (c.t === "Γ" && P[0].attackedThisRound) v += 8;
 if (c.t === "Φ" && (P[0].fx || []).some(f => f.t === "b")) v += 10;
 if (c.t === "б" && (P[0].lastRoundDmgTaken || 0) > 0) v += 4;
 if (c.t === "ж") v += (P[0].healsPlayedCount || 0) * 2;
 if (c.t === "л" && P[0].hp < 35) v += 10;
 if (P[0].revHeal > 0 && c.t !== "n") setGhost(0, v, "dmg", `−${v}`);
 else {
   let hv = healAmt(v, c);
   if (typeof hasRelic === "function") {
     if (hasRelic(0, "depth_silence") && ((CU.tar ? CU.a : CU.d) === 0)) hv += 6;
     if (hasRelic(0, "cup_asclepius")) hv = Math.round(hv * 1.2);
   }
   if (P[0].eternalYouthBonus > 0) hv = Math.ceil(hv * 1.25);
   const isDis = P[0].disorient > 0 && c.t !== "n";
   if (isDis) hv = Math.max(1, Math.round(hv * 0.5));
   const dbEcho = (P[0].dragonBloodActive > 0 && c.t !== "ф") ? Math.ceil(hv * 0.5) : 0;
   const totH = hv + dbEcho;
   let extraTag = isDis ? " (½)" : "";
   if (dbEcho > 0) extraTag += ` (+${dbEcho} ×1.5)`;
   if (c.t === "е" && !P[0].noHeal) {
    const overflow = Math.max(0, P[0].hp + hv - (P[0].maxHp || 100));
    if (overflow) extraTag += " · +" + Math.min(8, overflow) + " ЩИТ";
   }
   if (c.t === "г") extraTag += " · +4 ЩИТ";
   if (c.t === "и") {
     const hasSh = ((P[0].relicShield || 0) + (P[0].tempShield || 0) > 0) || P[0].shellDef > 0 || P[0].iceArmor > 0;
     extraTag += hasSh ? " · +14 ЩИТ" : " · +7 ЩИТ";
   }
   if (c.t === "ч") extraTag += " · MAX +15";
   if (c.t === "ш") extraTag += " · +15 ЩИТ";
   setGhost(0, totH, "heal", "+" + totH + extraTag);
 }
 if (c.t === "Δ") setGhost(foe, 8, "dmg", "−8 (КІНЕЦЬ КОЛА)");
 }
 if (c.t === "g" && !isColosseumHex(c, P[0].hp)) {
  const rounds = DUR[c.r] + durBonus();
  const tick = healAmt(val0(c), c);
  if (P[0].revHeal) setGhost(0, val0(c) * rounds, "dmg", `−${val0(c) * rounds} (ЕРЕБ)`);
  else if (!P[0].noHeal) setGhost(0, tick * rounds, "heal", `+${tick} × ${rounds} кіл`);
 }
 if (c.t === "p") { const tot = Math.ceil(DCARD_POISON_TICK[c.r] * k) * (DUR[c.r] + durBonus()); setGhost(foe, tot, "pz", "ОТРУТА −" + tot); }
 if (c.t === "v") { const v = healAmt(Math.round(val(c, P[0].hp, P[0].maxHp) * k), c); setGhost(0, v, "heal", "+" + v); }
 if (c.t === "0") { const v = healAmt(Math.round(15 * k), c); setGhost(0, v, "heal", "+" + v); }
 if (c.t === "Θ") { const td = dmgAmt(Math.ceil(val(c, P[0].hp, P[0].maxHp) * fgMult), c); setGhost(foe, td, "dmg", `−${td} ЧАС`); }
 if (c.t === "Ψ") { const hd = dmgAmt(Math.ceil(val(c, P[0].hp, P[0].maxHp) * fgMult), c); setGhost(foe, hd, "dmg", `−${hd}`); setGhost(0, 15, "dmg", (P[0].hp - 15 <= 35 && P[0].hp - 15 > 0) ? "−15 / +15" : "−15 ЖЕРТВА"); }
 if (c.t === "Σ") {
  const fa = P[foe].lastRoundAction;
  if (fa && fa.kind === "dmg" && fa.val > 0) { const nd = dmgAmt(Math.ceil(Math.max(1, Math.round(fa.val * 0.75)) * fgMult), c); setGhost(foe, nd, "dmg", `−${nd} (75%)`); }
  else if (fa && fa.kind === "heal" && fa.val > 0) { const nh = healAmt(fa.val, c); setGhost(0, nh, "heal", `+${nh} (100%)`); }
  else { const sh = healAmt(22, c); setGhost(0, sh, "heal", `+${sh} · +12 БРОНІ`); }
 }
 if (c.t === "Λ" && hasAnyDebuff(P[0])) { const ah = healAmt(18, c); setGhost(0, ah, "heal", `+${ah} ОЧИЩ.`); }
 if (c.t === "Υ") {
  const sd = dmgAmt(Math.ceil(val(c, P[0].hp, P[0].maxHp) * fgMult), c);
  setGhost(foe, sd, "dmg", `⇄ / −${sd}`);
 }
 if (c.t === "9" && n > 2) {
   const sp = dmgAmt(Math.round(10 * k), c);
   P.forEach((op, oi) => { if (oi !== 0 && oi !== foe && op.alive) setGhost(oi, sp, "dmg", "−" + sp); });
 }
}

(function () {
 "use strict";

 const ST_STAR_SVG = `<svg class="ui-svg st-tip-cat-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2L9.8 6.2L14.8 8L9.8 9.8L8 14.8L6.2 9.8L1.2 8L6.2 6.2Z" fill="currentColor"/></svg>`;
 const DEFENSIVE_KEYS = new Set(["sh", "ia", "hs", "ss", "th", "bi", "lr"]);
 const POSITIVE_KEYS = new Set(["rg", "bl", "dh", "fm", "ey", "fg", "vk", "db", "fb"]);
 const NEGATIVE_KEYS = new Set(["fz", "sfz", "pz", "bn", "bld", "wk", "ib", "hb", "sl", "rh", "stn", "ds", "sc", "tl", "br", "lab"]);
 const CAT_META = {
  positive: { label: "Позитивний ефект", fallback: "#34d399" },
  defensive: { label: "Захисний ефект", fallback: "#38bdf8" },
  negative: { label: "Негативний ефект", fallback: "#f43f5e" },
  special: { label: "Особливий ефект", fallback: "#fbbf24" }
 };
 const RELIC_TIER_COL = {
  bronze: "#f59e0b",
  silver: "#e2e8f0",
  gold: "#fde047"
 };
 const NUM_TOKEN_RE = /(?:[+−\-]?\d+(?:[.,]\d+)?(?:\s*(?:%|HP|кіл|кола|коло|раундів|раунди|раунд|ходів|ходи|хід|шкоди|броні|щита|раз(?:и|ів)?))?|×\d+(?:[.,]\d+)?|∞)/g;

 let _svgIdSeq = 0;
 let activeEl = null;
 let touchTimer = 0;
 let isTouchOpen = false;

 function escTip(s) {
  return String(s == null ? "" : s)
   .replace(/&/g, "&amp;")
   .replace(/</g, "&lt;")
   .replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;")
   .replace(/'/g, "&#39;");
 }

 function uniqSvgIds(svg) {
  if (!svg || typeof svg !== "string" || svg.indexOf("id=") === -1) return svg || "";
  const ids = new Set();
  svg.replace(/\bid="([^"]+)"/g, (_, id) => { ids.add(id); return _; });
  if (!ids.size) return svg;
  const suffix = "_stt" + (++_svgIdSeq);
  let out = svg;
  ids.forEach(oldId => {
   const nextId = oldId + suffix;
   const safe = oldId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
   out = out
    .replace(new RegExp(`\\bid="${safe}"`, "g"), `id="${nextId}"`)
    .replace(new RegExp(`url\\(#${safe}\\)`, "g"), `url(#${nextId})`)
    .replace(new RegExp(`(xlink:)?href="#${safe}"`, "g"), `$1href="#${nextId}"`);
  });
  return out;
 }

 function getCategoryKey(k) {
  if (DEFENSIVE_KEYS.has(k)) return "defensive";
  if (POSITIVE_KEYS.has(k)) return "positive";
  if (NEGATIVE_KEYS.has(k)) return "negative";
  if (typeof EFFECT_DEFS !== "undefined" && EFFECT_DEFS[k]) {
   return EFFECT_DEFS[k].kind === "negative" ? "negative" : "positive";
  }
  return "special";
 }

 function getEffectColor(el, k, catKey) {
  if (el && typeof getComputedStyle === "function") {
   const cssCol = getComputedStyle(el).getPropertyValue("--sc").trim();
   if (cssCol && cssCol !== "#fff" && cssCol !== "#ffffff") return cssCol;
  }
  if (k && typeof ST_COL !== "undefined" && ST_COL[k]) return ST_COL[k];
  return (CAT_META[catKey] && CAT_META[catKey].fallback) || "#fbbf24";
 }

 function parseTitleAndIcons(rawTitle, fallbackEl) {
  const str = String(rawTitle || "");
  const icons = [];
  const textOnly = str.replace(/<svg[\s\S]*?<\/svg>/gi, m => {
   icons.push(uniqSvgIds(m));
   return "";
  }).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  let iconsHtml = icons.join("");
  if (!iconsHtml && fallbackEl) {
   const em = fallbackEl.querySelector("em");
   if (em && em.innerHTML.indexOf("<svg") !== -1) iconsHtml = uniqSvgIds(em.innerHTML);
  }
  if (!iconsHtml) iconsHtml = ST_STAR_SVG;
  return { iconsHtml, title: textOnly || "Ефект" };
 }

 function cleanDesc(rawDesc) {
  let txt = String(rawDesc || "").trim();
  txt = txt.replace(/^Позитивний ефект:\s*/i, "");
  if (txt.length > 0) txt = txt.charAt(0).toUpperCase() + txt.slice(1);
  return txt;
 }

 function highlightDesc(rawDesc) {
  const safe = escTip(cleanDesc(rawDesc));
  NUM_TOKEN_RE.lastIndex = 0;
  return safe.replace(NUM_TOKEN_RE, m => `<span class="st-tip-num">${m}</span>`);
 }

 function ensureStTip() {
  let t = $("st-tip");
  if (!t) {
   t = document.createElement("div");
   t.id = "st-tip";
   t.setAttribute("role", "tooltip");
   t.setAttribute("aria-hidden", "true");
   document.body.appendChild(t);
  }
  return t;
 }

 function positionAndReveal(t, el) {
  const r = el.getBoundingClientRect();
  if (!r || (r.width === 0 && r.height === 0)) return;
  t.classList.remove("is-open", "is-below");
  t.style.visibility = "hidden";
  t.style.display = "block";
  const tw = t.offsetWidth || 244;
  const th = t.offsetHeight || 104;
  const vw = window.innerWidth || document.documentElement.clientWidth || 360;
  const vh = window.innerHeight || document.documentElement.clientHeight || 640;
  const pad = vw <= 460 ? 8 : 12;
  const gap = 13;
  const badgeCx = r.left + r.width / 2;
  let left = badgeCx - tw / 2;
  left = Math.max(pad, Math.min(vw - tw - pad, left));
  const arrowX = Math.max(18, Math.min(tw - 18, badgeCx - left));
  let top = r.top - th - gap;
  let isBelow = false;
  if (top < 10 || (top < 48 && r.bottom + gap + th <= vh - pad)) {
   isBelow = true;
   top = r.bottom + gap;
  }
  if (top + th > vh - pad) {
   top = Math.max(pad, vh - th - pad);
  }
  t.style.left = Math.round(left) + "px";
  t.style.top = Math.round(top) + "px";
  t.style.setProperty("--st-arrow-x", Math.round(arrowX) + "px");
  t.classList.toggle("is-below", isBelow);
  t.style.visibility = "";
  t.setAttribute("aria-hidden", "false");
  void t.offsetWidth;
  t.classList.add("is-open");
 }

 function buildCornersHtml() {
  return `<div class="st-tip-corners" aria-hidden="true"><span class="st-tip-c tl"></span><span class="st-tip-c tr"></span><span class="st-tip-c bl"></span><span class="st-tip-c br"></span></div>`;
 }

 function setActiveBadge(el) {
  if (activeEl && activeEl !== el) activeEl.classList.remove("is-tip-open");
  activeEl = el || null;
  if (activeEl) activeEl.classList.add("is-tip-open");
 }

 function hideStTip() {
  if (hoverTarget) {
   if (!hoverTarget.hasAttribute("title")) hoverTarget.title=hoverTarget.dataset.savedTip;
   if (hoverTarget.dataset.tipLabel==="auto") hoverTarget.removeAttribute("aria-label");
   delete hoverTarget.dataset.tipLabel;
   delete hoverTarget.dataset.savedTip;
   hoverTarget=null;
  }
  MatchCleanup.clearTimeout(touchTimer);
  isTouchOpen = false;
  if (activeEl) {
   activeEl.classList.remove("is-tip-open");
   activeEl = null;
  }
  const t = $("st-tip");
  if (t) {
   t.classList.remove("is-open", "is-below", "is-more");
   t.style.display = "none";
   t.setAttribute("aria-hidden", "true");
  }
 }

 function showStTip(el) {
  if (!el || !el.isConnected) return;
  if (hoverTarget) hideStTip();

  const t = ensureStTip();

  // Підтримка реліквій (Дарів Вівтаря) на сидінні
  if (el.classList.contains("relic-badge")) {
   const rid = el.dataset.rid;
   const relic = (typeof RELIC_BY_ID !== "undefined" && rid) ? RELIC_BY_ID[rid] : null;
   if (el.hasAttribute("title")) {
    el.setAttribute("data-relic-title", el.getAttribute("title") || "");
    el.removeAttribute("title");
   }
   const tier = (relic && relic.tier) || (el.classList.contains("tier-gold") ? "gold" : el.classList.contains("tier-silver") ? "silver" : "bronze");
   const col = RELIC_TIER_COL[tier] || "#fbbf24";
   const iconHtml = relic?.icon || el.innerHTML || ST_STAR_SVG;
   const title = relic ? relic.name : (el.getAttribute("data-relic-title") || "Дар Вівтаря").split(":")[0];
   const catLabel = relic && relic.tierName ? `Особливий ефект · ${relic.tierName}` : "Особливий ефект";
   const desc = relic ? relic.desc : ((el.getAttribute("data-relic-title") || "").split(":").slice(1).join(":") || "Пасивний ефект реліквії.");
   setActiveBadge(el);
   renderInfo(el,"special",col,iconHtml,title,catLabel,highlightDesc(desc));
   return;
  }

  // Переповнення статусів (+N)
  if (el.dataset.k === "__more") {
   const keys = (el.dataset.more || "").split(",").filter(Boolean);
   const items = keys.map(k => {
    const info = typeof statusInfo === "function" ? statusInfo(+el.dataset.p, k) : null;
    if (!info) return "";
    const catKey = getCategoryKey(k);
    const col = getEffectColor(null, k, catKey);
    const parsed = parseTitleAndIcons(info.t, null);
    return `<div class="st-more-row" style="--row-c:${col}"><div class="st-more-row-hdr"><span class="st-more-row-ic" aria-hidden="true">${parsed.iconsHtml}</span><b>${escTip(parsed.title)}</b></div><div class="st-more-row-desc">${highlightDesc(info.d)}</div></div>`;
   }).filter(Boolean).join("");
   if (!items) return;
   t.classList.add("is-more");
   t.dataset.cat = "special";
   t.style.setProperty("--st-c", "#fbbf24");
   t.innerHTML = `${buildCornersHtml()}<div class="st-tip-body"><div class="st-tip-hdr"><span class="st-tip-ico" aria-hidden="true">${ST_STAR_SVG}</span><span class="st-tip-title">Ще ефекти (${keys.length})</span></div><div class="st-tip-cat">${ST_STAR_SVG}<span>Особливий ефект</span></div><div class="st-more-list">${items}</div></div><span class="st-tip-tail" aria-hidden="true"></span>`;
   setActiveBadge(el);
   positionAndReveal(t, el);
   return;
  }

  const k = el.dataset.k;
  const info = typeof statusInfo === "function" ? statusInfo(+el.dataset.p, k) : null;
  if (!info) return;
  const catKey = getCategoryKey(k);
  const col = getEffectColor(el, k, catKey);
  const catLabel = CAT_META[catKey].label;
  const parsed = parseTitleAndIcons(info.t, el);

  setActiveBadge(el);
  renderInfo(el,catKey,col,parsed.iconsHtml,parsed.title,catLabel,highlightDesc(info.d));
 }

 let hoverTarget = null;
 function renderInfo(el, category, color, icon, title, label, description) {
  const t=ensureStTip();
  t.classList.remove("is-more");
  t.dataset.cat=category;
  t.style.setProperty("--st-c",color);
  t.innerHTML=buildCornersHtml()+`
   <div class="st-tip-body">
    <div class="st-tip-hdr"><span class="st-tip-ico" aria-hidden="true">${uniqSvgIds(icon || ST_STAR_SVG)}</span>
     <span class="st-tip-title">${escTip(title)}</span></div>
    ${label ? `<div class="st-tip-cat">${ST_STAR_SVG}<span>${escTip(label)}</span></div>` : ""}
    ${description ? `<div class="st-tip-desc">${description}</div>` : ""}
   </div><span class="st-tip-tail" aria-hidden="true"></span>`;
  positionAndReveal(t,el);
 }

 // Опис може містити SVG мастей. Виділяємо числа лише у видимому тексті.
 function cardDescription(html) {
  const box=document.createElement("div");
  box.innerHTML=uniqSvgIds(html);
  const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while (walker.nextNode()) {
   if (!walker.currentNode.parentElement.closest("svg")) nodes.push(walker.currentNode);
  }
  for (const node of nodes) {
   const parts=document.createDocumentFragment();
   let start=0;
   for (const match of node.data.matchAll(NUM_TOKEN_RE)) {
    const num=document.createElement("span");
    num.className="st-tip-num";
    num.textContent=match[0];
    parts.append(node.data.slice(start,match.index),num);
    start=match.index+match[0].length;
   }
   if (start) {
    parts.append(node.data.slice(start));
    node.replaceWith(parts);
   }
  }
  return box.innerHTML;
 }

 window.showTip=function(c,el) {
  hideStTip();
  previewCard(c);
  const hp=P[0]?.hp ?? 100;
  const hex=isColosseumHex(c,hp);
  const special=isSp(c.t);
  const type=hex ? "Атака Колізею" : special ? "Спецкарта" : c.t==="p" ? "Отрута" :
    c.t==="g" ? "Відновлення" : HEAL_CARDS.includes(c.t) ? "Лікування" : "Атака";
  const color=hex ? "#fda4af" : special ? "#ffcf70" : ["#65dfa1","#80bcff","#ce99ff","#ff8591","#ffd572"][c.r];
  const label=R[c.r].n+" · "+type;
  let desc=DESC[c.t](c,val(c,hp,P[0]?.maxHp)).replace(/^(?:Зелена|Синя|Фіолетова|Червона|Легендарна)(?: карта(?: здоров'я| атаки)?)?:\s*/i,"");
  desc=desc.charAt(0).toUpperCase()+desc.slice(1);
  if (isFirstPrioritySpec(c.t)) desc=`<div class="st-card-note">${UI_IC.firstPriority} <b>Перший номер</b> — реагує на атаку ще до власного ходу, навіть у захисті.</div>`+desc;
  if (hex) desc+=`<div class="st-card-note">${UI_IC.blood} <b>Спрага Колізею</b> — за HP &gt; 60 замість лікування карта завдає −${colosseumHexDmg(c,hp)} HP.</div>`;
  renderInfo(el,"card",color,iconFor(c),cardName(c),label,cardDescription(desc));
 };

 window.DCARD_bindBattleTips=function() {
  const selector="#topbar .icon-btn,#round-pill,#arena-pill,#emote-fab,#btn-reforge,#hand .sn-effect .fx-pill,#hand .sn-rank,#hand .card [title]";
  function enter(event) {
   if (event.pointerType && event.pointerType!=="mouse") return;
   const el=event.target.closest?.(selector);
   if (!el || el===hoverTarget || !el.title) return;
   const card=el.closest(".card");
   const title=el.title;
   if (card?._tipCard) window.showTip(card._tipCard,card);
   else {
    hideStTip();
    const arena=el.id==="arena-pill", forge=el.id==="btn-reforge";
    const heading=arena ? CUR_ARENA?.name || "Арена" : forge ? "Перековка" : title;
    const body=arena || forge ? highlightDesc(title.replace(/^Арена «[^»]+»:\s*/,"")) : "";
    renderInfo(el,"control","#ffcf80",el.querySelector("svg")?.outerHTML,heading,arena?"Правило арени":"",body);
   }
   hoverTarget=el;
   el.dataset.savedTip=title;
   el.removeAttribute("title");
   if (!el.hasAttribute("aria-label")) {
    el.dataset.tipLabel="auto";
    el.setAttribute("aria-label",title);
   }
  }
  function leave(event) {
   if (hoverTarget?.contains(event.target) && !hoverTarget.contains(event.relatedTarget)) hideStTip();
  }
  MatchCleanup.trackDom(document,"pointerover",enter);
  MatchCleanup.trackDom(document,"pointerout",leave);
  MatchCleanup.trackDom(document,"focusin",enter);
  MatchCleanup.trackDom(document,"focusout",leave);
  const arenaButton = $("arena-pill");
  if (arenaButton) MatchCleanup.trackDom(arenaButton,"click",event=>{
   arenaButton.focus({preventScroll:true});
   enter(event);
  });
  MatchCleanup.trackDom(document,"keydown",event=>{if(event.key==="Escape") hideStTip();});
  MatchCleanup.onDestroy(hideStTip);
 };
 window.showStTip = showStTip;
 window.hideStTip = hideStTip;

 const sx = $("seats");
 const hit_ = e => e.target && e.target.closest ? e.target.closest(".st, .relic-badge") : null;
 if (sx) {
  sx.addEventListener("pointerover", e => {
   if (e.pointerType !== "mouse") return;
   const c = hit_(e);
   if (c && c !== activeEl) {
    isTouchOpen = false;
    showStTip(c);
   }
  });
  sx.addEventListener("pointerout", e => {
   if (e.pointerType !== "mouse") return;
   const c = hit_(e);
   if (!c) return;
   if (e.relatedTarget && c.contains(e.relatedTarget)) return;
   const next = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(".st, .relic-badge") : null;
   if (!next) hideStTip();
  });
  sx.addEventListener("click", e => {
   const c = hit_(e);
   if (!c) return;
   e.stopPropagation();
   if (activeEl === c && isTouchOpen) {
    hideStTip();
    return;
   }
   isTouchOpen = true;
   showStTip(c);
   MatchCleanup.clearTimeout(touchTimer);
   touchTimer = MatchCleanup.setTimeout(hideStTip, 4500);
  });
  if (typeof MutationObserver !== "undefined") {
   const stObs = new MutationObserver(() => {
    if (activeEl && !activeEl.isConnected) hideStTip();
   });
   stObs.observe(sx, { childList: true, subtree: true });
  }
 }
 document.addEventListener("pointerdown", e => {
  if (!activeEl && !hoverTarget && $("st-tip")?.dataset.cat!=="card") return;
  if (e.target && e.target.closest && e.target.closest(".st, .relic-badge, #st-tip")) return;
  hideStTip();
 }, { passive: true });
 window.addEventListener("resize", hideStTip, { passive: true });
})();

function trail(e, col) {
 const pScale = window.vfxParticleScale ? vfxParticleScale(false) : 1;
 if (pScale <= 0) return () => {};
 const minGap = pScale < 1 ? 84 : 42;
 let on = true, last = 0;
 const step = now => {
  if (!on || !e.isConnected) return false;
  if (now - last > minGap) {
   last = now;
   const r = e.getBoundingClientRect();
   const g = document.createElement("div");
   g.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 12}px;top:${r.top + r.height / 2 - 12}px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);opacity:.65;z-index:58;pointer-events:none`;
   (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(g);
   an(g, [{ opacity: .65, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.3)" }], 260).then(() => g.remove());
  }
  return true;
 };
 const handle = window.FrameLimiter ? FrameLimiter.animate(step) : null;
 if (!handle) {
  const f = now => { if (step(now) !== false) requestAnimationFrame(f); };
  requestAnimationFrame(f);
 }
 return () => { on = false; if (handle) handle.stop(); };
}
function sparkBurst(x, y, cols, n, spd) {
 const isKeyHit = n >= 16;
 const pScale = window.vfxParticleScale ? vfxParticleScale(isKeyHit) : 1;
 if (pScale <= 0) return;
 const count = Math.max(isKeyHit ? 3 : 2, Math.round(n * pScale));
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 for (let k = 0; k < count; k++) {
  const q = document.createElement("div"), c = cols[k % cols.length];
  const ang = Math.random() * 6.283, v = (spd || 90) * (.45 + Math.random() * .9), L = 9 + Math.random() * 15;
  q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${L}px;height:2.6px;margin:-1px 0 0 -${L}px;border-radius:2px;background:linear-gradient(90deg,transparent,${c});box-shadow:0 0 6px ${c};z-index:62;pointer-events:none`;
  layer.appendChild(q);
  an(q, [
   { transform: `translate3d(0,0,0) rotate(${ang}rad) scaleX(1)`, opacity: 1 },
   { transform: `translate3d(${(Math.cos(ang) * v).toFixed(1)}px,${(Math.sin(ang) * v).toFixed(1)}px,0) rotate(${ang}rad) scaleX(.9)`, opacity: 1, offset: .55 },
   { transform: `translate3d(${(Math.cos(ang) * v * 1.15).toFixed(1)}px,${(Math.sin(ang) * v * 1.15 + 50).toFixed(1)}px,0) rotate(${ang + .6}rad) scaleX(.2)`, opacity: 0 }
  ], 520 + Math.random() * 300, { easing: "ease-out" }).then(() => q.remove());
 }
}
function starburst(x, y, col, sz) {
 const pts = [];
 for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10, r = k % 2 ? 22 : 48; pts.push((Math.cos(a) * r).toFixed(1) + "," + (Math.sin(a) * r).toFixed(1)); }
 const e = fxBox(`<svg viewBox="-50 -50 100 100"><polygon points="${pts.join(" ")}" fill="${col}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle r="14" fill="#fff"/></svg>`, sz, x, y);
 e.style.filter = `drop-shadow(0 0 16px ${col})`; e.style.zIndex = 61;
 an(e, [{ transform: "scale(.2) rotate(-25deg)", opacity: 1 }, { transform: "scale(1.1) rotate(6deg)", opacity: 1, offset: .35 }, { transform: "scale(1.45) rotate(14deg)", opacity: 0 }], 520, { easing: "ease-out" }).then(() => e.remove());
}
function shock(x, y, col, sz) {
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 const e = document.createElement("div");
 e.style.cssText = `position:fixed;left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;border:3px solid ${col};box-shadow:0 0 16px ${col},inset 0 0 14px ${col}66;z-index:59;pointer-events:none`;
 layer.appendChild(e);
 an(e, [{ transform: "scale(.15,.06)", opacity: .95 }, { transform: "scale(1.7,.62)", opacity: 0 }], 620, { easing: "ease-out" }).then(() => e.remove());
 const f = document.createElement("div");
 f.style.cssText = `position:fixed;left:${x - sz * .6}px;top:${y - sz * .6}px;width:${sz * 1.2}px;height:${sz * 1.2}px;border-radius:50%;background:radial-gradient(#fff,${col}88 40%,transparent 70%);z-index:58;pointer-events:none`;
 layer.appendChild(f);
 an(f, [{ transform: "scale(.3)", opacity: .9 }, { transform: "scale(1.6)", opacity: 0 }], 300, { easing: "ease-out" }).then(() => f.remove());
}
function notes(x, y, col, n) {
 const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
 if (pScale <= 0) return;
 const count = Math.max(2, Math.round(n * pScale));
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 const g = [
   `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M10 18V5l9-2v4l-7 1.6V18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.5" cy="18" r="2.8" fill="currentColor"/></svg>`,
   `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M8 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.8" cy="18" r="2.5" fill="currentColor"/><circle cx="16.8" cy="16" r="2.5" fill="currentColor"/></svg>`,
   `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M7 18V6l12-2v12M7 10l12-2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5" cy="18" r="2.3" fill="currentColor"/><circle cx="17" cy="16" r="2.3" fill="currentColor"/></svg>`
 ];
 for (let k = 0; k < count; k++) {
  const q = document.createElement("div");
  const sz = Math.round(18 + Math.random() * 10);
  q.innerHTML = g[k % 3];
  q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;color:${col};filter:drop-shadow(0 0 7px ${col});z-index:62;pointer-events:none`;
  layer.appendChild(q);
  const dx = (Math.random() - .5) * 110, dy = -(50 + Math.random() * 60);
  an(q, [{ transform: "translate3d(0,0,0) scale(.4) rotate(0)", opacity: 0 }, { transform: `translate3d(${(dx * .5).toFixed(1)}px,${(dy * .5).toFixed(1)}px,0) scale(1.1) rotate(${(dx / 4).toFixed(1)}deg)`, opacity: 1, offset: .35 }, { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(.8) rotate(${(dx / 2).toFixed(1)}deg)`, opacity: 0 }], 800 + Math.random() * 300, { easing: "ease-out" }).then(() => q.remove());
 }
}

function frostShards(x, y, n, spd) {
 const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
 if (pScale <= 0) return;
 const count = Math.max(3, Math.round(n * pScale));
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 const cols = ["#ffffff", "#bae6fd", "#7dd3fc", "#e0f7ff"];
 for (let k = 0; k < count; k++) {
  const q = document.createElement("div"), w = 6 + Math.random() * 10;
  q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${w * 1.6}px;background:linear-gradient(135deg,#fff,${cols[k % 4]});clip-path:polygon(50% 0,100% 100%,0 100%);z-index:62;pointer-events:none;filter:drop-shadow(0 0 4px #7dd3fc)`;
  layer.appendChild(q);
  const ang = Math.random() * 6.283, v = (spd || 70) * (.5 + Math.random());
  an(q, [
   { transform: "translate3d(0,0,0) rotate(0)", opacity: 1 },
   { transform: `translate3d(${(Math.cos(ang) * v).toFixed(1)}px,${(Math.sin(ang) * v - 14).toFixed(1)}px,0) rotate(${Math.round(Math.random() * 360)}deg)`, opacity: 1, offset: .5 },
   { transform: `translate3d(${(Math.cos(ang) * v * 1.2).toFixed(1)}px,${(Math.sin(ang) * v + 60).toFixed(1)}px,0) rotate(${Math.round(Math.random() * 720)}deg)`, opacity: 0 }
  ], 800 + Math.random() * 300, { easing: "ease-out" }).then(() => q.remove());
 }
}
function frostShatter(i) {
 const el = $("p" + i); if (!el) return;
 const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
 frostShards(x, y, 22, 90); frostShards(x, r.bottom, 8, 40);
 ring(x, y, "#bae6fd", 120); pop(i, "ЛЬОД ТРІСНУВ", "#bae6fd"); snd("shatter");
}
async function iceFx(a, d) {
 const myGame = gameId;
 strikeArrow(a, d, "#7dd3fc");
 await orb(a, d, "#e0f7ff");
 if (myGame !== gameId) return;
 const D = seatC(d);
 snd("ice");
 ring(D.x, D.y, "#e0f7ff", 150); ring(D.x, D.y, "#7dd3fc", 105);
 frostShards(D.x, D.y, 18, 85);
 burst(d, "#bae6fd"); burst(d, "#ffffff");
 pop(d, "ЗАМОРОЖЕНО", "#bae6fd");
 if ($("fl").animate) $("fl").animate([{ opacity: .35, boxShadow: "inset 0 0 90px 25px #7dd3fc" }, { opacity: 0, boxShadow: "inset 0 0 90px 25px #7dd3fc" }], { duration: 500 });
 await sl(350);
}

function hideTip() {
 hideStTip();
}

function shake(e) {
 if (typeof SETTINGS !== 'undefined' && !SETTINGS.shake) return;
 if (!e || !e.animate) return;
 const isPl = e.classList && e.classList.contains("pl");
 const b = isPl ? "translate(-50%, -50%) " : "";
 e.animate([
 { transform: b + "translateX(0)" },
 { transform: b + "translateX(-7px)" },
 { transform: b + "translateX(7px)" },
 { transform: b + "translateX(-4px)" },
 { transform: b + "translateX(0)" }
 ], { duration: 360 });
}

function classifyPopKind(t, col, kindHint) {
 if (kindHint) return kindHint;
 const s = String(t || "").trim();
 const up = s.toUpperCase();
 const c = String(col || "").toLowerCase();
 if (/ПІДПАЛ|ГОРІНН|ВОГНИЩ|ПОЛУМ|ПОПІЛ|КУЗН|КАРА ВОГН|МАГМА/.test(up) || ((c === "#f97316" || c === "#fb923c") && !s.startsWith("−") && !s.startsWith("-"))) {
  return "fire";
 }
 if (/ЗАМОРОЖ|МОРОЗ|ЛЬОД|КРИГ|БОРЕЙ|ПІСОК ЧАСУ|ВИКРИВЛЕННЯ ЧАСУ|СКАМ'ЯН|ЗАБЛОКОВ|БЛОК СПЕЦ|ЗАМКНЕН/.test(up)) {
  return "frost";
 }
 if (/ЩИТ|БЛОК!|ВІДБИТТ|УХИЛЕН|ПАНЦИР|БРОН|КАМ'ЯНА ШКІР|НИТЬ|ІМУНІТЕТ|БАР'ЄР|ЗАХИСТ|КОНТРАТАК/.test(up)) {
  return "guard";
 }
 if (/ОТРУ|ПРОКЛЯТ|УПОВІЛЬН|ДЕЗОРІЄНТ|СПАЛЕНО|ВТРАТА|ВИКРАД|ПРОМАХ|СЛАБК|ЛАБІРИНТ/.test(up)) {
  return "poison";
 }
 if ((s.startsWith("+") && (/HP|^\+\d+$/.test(up) || /РЕГЕН|МОХ|ТІНЬ|ДУБЛЬ|НОСФЕРАТУ|ОЧИЩ/.test(up))) || /РЕГЕН|ВІДНОВЛЕН|ОЧИЩЕН|МОХ|КОРІННЯ|РІВНОВАГ/.test(up)) {
  return "heal";
 }
 if (s.startsWith("−") || s.startsWith("-") || /КРИТ|ВІДДАЧА|КРОВОТЕЧ|ПРОБИВ|ВИБУВ|СТРАТ|ДЕТОНАЦ|ГНІВ|ВІДПЛАТ|ЗАСІДК|ІСКРА|УКУС|ЖЕРТВ|РОЗБИТТ|РОЗКОЛ|ПОЖИРАН|ТРЯСК|ДЗИНЬ|ДОЛЯ/.test(up)) {
  return "damage";
 }
 return "buff";
}

function pop(i, t, col, kindHint) {
 if (!$("p" + i)) return;
 const layer = getVfxLayer();
 const point = seatC(i);
 const str = String(t ?? "");
 const up = str.toUpperCase();
 const kind = classifyPopKind(str, col, kindHint);
 const isNumeric = /^[−\-+]\d+(?:\s*HP)?$/i.test(str.trim());
 const numMatch = str.match(/[−\-](\d+)/);
 const isHeavy = kind === "damage" && ((numMatch && Number(numMatch[1]) >= 25) || /КРИТ|СТРАТ|ВИБУВ|ПРОБИВ/.test(up));

 const label = document.createElement("span");
 label.className = "pop rite-result";
 label.dataset.seat = i;
 label.dataset.kind = kind;
 if (isNumeric) label.dataset.numeric = "1";
 if (isHeavy) label.dataset.heavy = "1";
 label.textContent = str;
 label.style.setProperty("--pop-c", col || "#f3ead6");

 const taken = new Set([...layer.querySelectorAll(".rite-result")].filter(n=>n.dataset.seat===String(i)).map(n=>Number(n.dataset.line)));
 let line = 0;
 while (taken.has(line)) line++;
 label.dataset.line = line;
 layer.append(MatchCleanup.trackVfx(label));

 const half = label.offsetWidth/2;
 const x = point.x + (point.x > innerWidth*.54 || (i===1 && P.length===2) ? -1 : 1)*(51+half);
 const top = $("topbar").getBoundingClientRect().bottom + 6;
 const bottom = ($("hand").getBoundingClientRect().top || innerHeight) - label.offsetHeight - 6;
 const y = point.y - 17 + (point.y < innerHeight/2 ? 1 : -1)*line*34;
 label.style.left = Math.max(half+6,Math.min(innerWidth-half-6,x))+"px";
 label.style.top = Math.max(top,Math.min(bottom,y))+"px";

 const remove = () => {MatchCleanup.untrackVfx(label);label.remove()};
 if (!label.animate) { MatchCleanup.setTimeout(remove,1050); return; }
 const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || SETTINGS.vfxLevel==="minimal";
 if (calm) {
  const anim = label.animate([
   {opacity:0},
   {opacity:.9,offset:.15},
   {opacity:.9,offset:.75},
   {opacity:0}
  ],{duration:1050});
  anim.finished.then(remove,remove);
  return;
 }

 let frames, timing;
 if (kind === "damage") {
  frames = [
   {transform:"translate3d(0,6px,0) scale(1.62)",opacity:0},
   {transform:"translate3d(-4px,-2px,0) scale(.92)",opacity:.94,offset:.07},
   {transform:"translate3d(3px,-5px,0) scale(1.06)",opacity:.92,offset:.14},
   {transform:"translate3d(0,-8px,0) scale(1)",opacity:.88,offset:.24},
   {transform:"translate3d(0,-16px,0) scale(1)",opacity:.80,offset:.68},
   {transform:"translate3d(0,-34px,0) scale(.94)",opacity:0}
  ];
  timing = {duration:isHeavy ? 1320 : 1180, easing:"linear"};
 } else if (kind === "heal") {
  frames = [
   {transform:"translate3d(0,14px,0) scale(.84)",opacity:0},
   {transform:"translate3d(0,2px,0) scale(1.02)",opacity:.84,offset:.28},
   {transform:"translate3d(0,-10px,0) scale(1.04)",opacity:.88,offset:.58},
   {transform:"translate3d(0,-32px,0) scale(.98)",opacity:0}
  ];
  timing = {duration:1420, easing:"cubic-bezier(.22,.61,.36,1)"};
 } else if (kind === "fire") {
  frames = [
   {transform:"translate3d(0,10px,0) scale(.82,1.18)",opacity:0},
   {transform:"translate3d(4px,0,0) scale(1.08,.96)",opacity:.90,offset:.15},
   {transform:"translate3d(-4px,-11px,0) scale(.98,1.05)",opacity:.86,offset:.38},
   {transform:"translate3d(3px,-22px,0) scale(1.03,1.02)",opacity:.76,offset:.66},
   {transform:"translate3d(-2px,-40px,0) scale(.92,1.14)",opacity:0}
  ];
  timing = {duration:1320, easing:"ease-out"};
 } else if (kind === "frost") {
  frames = [
   {transform:"translate3d(0,0,0) scale(1.36,.74)",opacity:0},
   {transform:"translate3d(0,0,0) scale(.98,1.03)",opacity:.90,offset:.12},
   {transform:"translate3d(0,0,0) scale(1,1)",opacity:.88,offset:.22},
   {transform:"translate3d(0,-2px,0) scale(1,1)",opacity:.84,offset:.74},
   {transform:"translate3d(0,8px,0) scale(1.12,.88)",opacity:0}
  ];
  timing = {duration:1280, easing:"ease-out"};
 } else if (kind === "poison") {
  frames = [
   {transform:"translate3d(-16px,4px,0) skewX(10deg) scale(.86)",opacity:0},
   {transform:"translate3d(4px,-4px,0) skewX(-5deg) scale(1.03)",opacity:.86,offset:.22},
   {transform:"translate3d(-3px,-12px,0) skewX(4deg) scale(1)",opacity:.82,offset:.56},
   {transform:"translate3d(10px,-24px,0) skewX(-6deg) scale(.92)",opacity:0}
  ];
  timing = {duration:1360, easing:"ease-in-out"};
 } else if (kind === "guard") {
  frames = [
   {transform:"translate3d(0,0,0) scale(.42,1.12)",opacity:0},
   {transform:"translate3d(0,-3px,0) scale(1.08,.97)",opacity:.92,offset:.16},
   {transform:"translate3d(0,-5px,0) scale(1,1)",opacity:.88,offset:.30},
   {transform:"translate3d(0,-10px,0) scale(1,1)",opacity:.82,offset:.74},
   {transform:"translate3d(0,-18px,0) scale(1.16,.86)",opacity:0}
  ];
  timing = {duration:1220, easing:"cubic-bezier(.2,.8,.3,1)"};
 } else {
  frames = [
   {transform:"translate3d(0,8px,0) scale(.72)",opacity:0},
   {transform:"translate3d(0,-4px,0) scale(1.07)",opacity:.90,offset:.20},
   {transform:"translate3d(0,-14px,0) scale(1.01)",opacity:.84,offset:.68},
   {transform:"translate3d(0,-28px,0) scale(1.08)",opacity:0}
  ];
  timing = {duration:1260, easing:"ease-out"};
 }

 const anim = label.animate(frames, timing);
 anim.finished.then(remove,remove);
}

function burst(i, col) {
 const pScale = window.vfxParticleScale ? vfxParticleScale(true) : 1;
 if (pScale <= 0) return;
 const el = $("p" + i);
 if (!el) return;
 const r = el.getBoundingClientRect();
 const count = Math.max(3, Math.round(12 * pScale));
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 for (let k = 0; k < count; k++) {
  const p = document.createElement("div");
  p.className = "pt";
  p.style.background = col;
  p.style.left = r.left + r.width / 2 + "px";
  p.style.top = r.top + r.height / 2 + "px";
  layer.appendChild(p);
  const a = Math.random() * 6.28, d = 30 + Math.random() * 52;
  an(p, [
   { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
   { transform: `translate3d(${(Math.cos(a) * d).toFixed(1)}px,${(Math.sin(a) * d).toFixed(1)}px,0) scale(0)`, opacity: 0 }
  ], 550 + Math.random() * 300).then(() => p.remove());
 }
}

function sliceSeat(i, e) {
 const par = e.parentNode, mk = clip => {
 const c = e.cloneNode(true);
 c.removeAttribute("id"); c.querySelectorAll("[id]").forEach(x => x.removeAttribute("id"));
 c.className = "pl pl-medallion banner-" + (P[i]?.bannerId || "obsidian") + (P[i]?.hasCustomShield ? " has-custom-shield" : ""); c.style.clipPath = clip; c.style.zIndex = 6; par.appendChild(c); return c;
 };
 const a = mk("polygon(0 0,100% 0,0 100%)"), b = mk("polygon(100% 0,100% 100%,0 100%)");
 e.style.visibility = "hidden";
 const base = "translate(-50%,-50%)", end = "grayscale(1) brightness(.6)";
 if (a.animate) {
 const sl = document.createElement("div");
 sl.className = "slash"; sl.style.left = e.style.left; sl.style.top = e.style.top; par.appendChild(sl);
 sl.animate([{ transform: base + " rotate(-40deg) scaleX(0)", opacity: 1 }, { transform: base + " rotate(-40deg) scaleX(1)", opacity: 1, offset: .35 }, { transform: base + " rotate(-40deg) scaleX(1.1)", opacity: 0 }], { duration: 520 }).finished.then(() => sl.remove(), () => sl.remove());
 a.animate([{ transform: base }, { transform: base, offset: .3 }, { transform: base + " translate(-22px,10px) rotate(-14deg)", filter: end, opacity: .55 }], { duration: 1100, fill: "forwards", easing: "ease-in" });
 b.animate([{ transform: base }, { transform: base, offset: .3 }, { transform: base + " translate(18px,26px) rotate(16deg)", filter: end, opacity: .55 }], { duration: 1100, fill: "forwards", easing: "ease-in" });
 }
 burst(i, "#ff3b3b"); burst(i, "#ffffff"); snd("slice");
 if ($("stage").animate) $("stage").animate([{ transform: "scale(1)" }, { transform: "scale(1.05) rotate(-.8deg)" }, { transform: "scale(1)" }], { duration: 500 });
}

const AURA = {};
let _auraHandle = null;
function auraKill(i) { const A = AURA[i]; if (!A) return; [...A.stones, A.pz, A.skull].forEach(e => e && e.remove()); delete AURA[i]; }
function auraKillAll() {
 Object.keys(AURA).forEach(auraKill);
 if (_auraHandle) { _auraHandle.stop(); _auraHandle = null; }
}
window.auraKillAll = auraKillAll;

function auraPart(x, y, css, dx, dy, ms) {
 const pScale = window.vfxParticleScale ? vfxParticleScale(false) : 1;
 if (pScale <= 0) return;
 if (pScale < 1 && Math.random() > pScale) return;
 const layer = window.getVfxLayer ? getVfxLayer() : document.body;
 const maxNodes = (window.SETTINGS && SETTINGS.vfxLevel === "minimal") ? 12 : (window.SETTINGS && SETTINGS.vfxLevel === "reduced") ? 32 : 72;
 if (layer && layer.id === "vfx-layer" && layer.childElementCount >= maxNodes) return;
 const noGlow = !!(document.body && document.body.classList.contains("gfx-no-glow"));
 const safeCss = noGlow ? String(css || "").replace(/box-shadow:[^;]+;?/gi, "").replace(/filter:[^;]+;?/gi, "") : css;
 const e = document.createElement("div");
 e.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:11;${safeCss}`;
 layer.appendChild(e);
 an(e, [{ transform: "translate3d(0,0,0) scale(1)", opacity: .9 }, { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(.2)`, opacity: 0 }], ms, { easing: "ease-out" }).then(() => e.remove());
}

let _auraRectEpoch = 0;
function invalidateAuraLayout() { _auraRectEpoch++; }
if (typeof window !== "undefined") {
 window.addEventListener("resize", () => { _auraRectEpoch++; }, { passive: true });
}

function auraTick(now) {
 const inMenu = ($("ov") && $("ov").style.display !== "none") || (typeof isPaused !== "undefined" && isPaused);
 const anyModal = document.body && (document.body.classList.contains("settings-open") || document.body.classList.contains("modal-open"));
 if (typeof P === "undefined" || !P || !P.length || inMenu || anyModal) {
  Object.keys(AURA).forEach(auraKill);
  if (!P || !P.length || inMenu) { _auraHandle = null; return false; }
  return true;
 }
 const isMobAura = window.innerWidth <= 767;
 // Збираємо геометрію перед будь-яким записом у шар ефектів.
 for (const [i, p] of P.entries()) {
  const A = AURA[i];
  if (!A || !p.alive || (A.epoch === _auraRectEpoch && now - A.rectAt <= 360)) continue;
  const seat = $("p" + i);
  if (!seat) continue;
  A.r = seat.getBoundingClientRect();
  A.sr = seat.querySelector(".pl-banner-shield")?.getBoundingClientRect() || A.r;
  A.rectAt = now;
  A.epoch = _auraRectEpoch;
 }

 const mobMul = isMobAura ? 1.65 : 1;
 let anyActiveAura = false;
 P.forEach((p, i) => {
  const el = $("p" + i);
  const blad = !!(el && p.alive && p.fx && p.fx.some(x => x.blad));
  const pz = el && p.alive && p.fx ? p.fx.reduce((sum,x) => sum + (x.t === "p"), 0) : 0;
  const brn = !!(el && p.alive && p.fx && p.fx.some(x => x.t === "b"));
  const fz = !!(el && p.alive && p.frost);
  const slw = !!(el && p.alive && p.slow > 0);
  let A = AURA[i];
  if (!blad && !pz && !brn && !fz && !slw) { if (A) auraKill(i); return; }
  anyActiveAura = true;
  if (!A) A = AURA[i] = { stones: [], pz: null, skull: null, tt: [0, 0, 0], tb: 0, tbr: 0, rectAt: 0, epoch: -1, r: null, sr: null };
  if (!A.r) {
   const shEl = el.querySelector(".pl-banner-shield");
   A.r = el.getBoundingClientRect();
   A.sr = shEl ? shEl.getBoundingClientRect() : A.r;
   A.rectAt = now;
   A.epoch = _auraRectEpoch;
  }
  const r = A.r, sr = A.sr;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (brn && now - (A.tbr || 0) > 260 * mobMul) {
   A.tbr = now;
   auraPart(r.left + Math.random() * r.width, r.bottom - 8, `width:5px;height:5px;border-radius:50%;background:${["#fde047", "#f97316", "#475569"][rnd(3)]};box-shadow:0 0 6px #f97316`, (Math.random() - .5) * 30, -(60 + Math.random() * 50), 900);
  }
  if (fz && now - (A.tf || 0) > 190 * mobMul) {
   A.tf = now;
   const uX = (Math.random() - 0.5) * 2;
   const edgeY = sr.bottom - (1 - Math.abs(uX)) * (sr.height * 0.22);
   auraPart(cx + uX * (sr.width * 0.42), edgeY, "width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fff,#7dd3fc 60%,transparent);box-shadow:0 0 8px #7dd3fc", (Math.random() - .5) * 8, 16 + Math.random() * 16, 900);
   if (Math.random() < .35) auraPart(sr.left + 8 + Math.random() * (sr.width - 16), sr.top + 8 + Math.random() * (sr.height * 0.72), isMobAura ? "width:8px;height:8px;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)" : "width:8px;height:8px;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 4px #7dd3fc)", 0, -10, 750);
  }
  if (slw && now - (A.tsl || 0) > 165 * mobMul) {
   A.tsl = now;
   const dw = 5.5 + Math.random() * 4;
   const uX = (Math.random() - 0.5) * 2;
   const dx0 = cx + uX * (sr.width * 0.42);
   const dy0 = sr.bottom - Math.abs(uX) * (sr.height * 0.22) - 2;
   auraPart(dx0, dy0, `width:${dw}px;height:${dw * 1.45}px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(circle at 35% 30%,#c084fc 0%,#18181b 55%,#09090b 100%);border:1px solid #a855f7;box-shadow:0 0 8px #9333ea`, (Math.random() - .5) * 5, 22 + Math.random() * 20, 950);
   if (Math.random() < .55) {
    const sw = 9 + Math.random() * 8;
    auraPart(sr.left + 10 + Math.random() * (sr.width - 20), sr.top + sr.height * .35 + Math.random() * (sr.height * .45), `width:${sw}px;height:${sw}px;border-radius:50%;background:radial-gradient(circle,rgba(192,132,252,0.55),rgba(88,28,135,0.2) 65%,transparent)`, (Math.random() - .5) * 14, -(18 + Math.random() * 18), 900);
   }
  }
  if (blad && !A.stones.length) {
   for (let k = 0; k < 3; k++) { const q = fxBox(SVG_IC.r, 24, 0, 0); q.style.left = "0"; q.style.top = "0"; if (!isMobAura) q.style.filter = "drop-shadow(0 0 9px #ef4444)"; A.stones.push(q); }
  } else if (!blad && A.stones.length) { A.stones.forEach(q => q.remove()); A.stones = []; }
  A.stones.forEach((q, k) => {
   const a = now / 1500 + k * 2.094, d = (Math.sin(a) + 1) / 2;
   const x = cx + Math.cos(a) * (sr.width * .56 + 8), y = (cy + 4) + Math.sin(a) * (sr.height * .44 + 8) + Math.sin(now / 800 + k) * 2.5;
   q.style.transform = `translate3d(${(x - 12).toFixed(1)}px,${(y - 12).toFixed(1)}px,0) scale(${(.72 + .36 * d).toFixed(2)}) rotate(${Math.round(now / 40 + k * 60)}deg)`;
   q.style.opacity = (.62 + .38 * d).toFixed(2); q.style.zIndex = d > .5 ? 12 : 11;
   if (now - A.tt[k] > 170 * mobMul) { A.tt[k] = now; auraPart(x - 2, y - 2, "width:5px;height:5px;border-radius:50%;background:#f87171;box-shadow:0 0 8px #ef4444", (Math.random() - .5) * 10, 14 + Math.random() * 10, 750); }
  });
  if (A.pz && !A.pz.isConnected) { A.pz = null; }
  if (A.skull) { A.skull.remove(); A.skull = null; }
  if (pz && !A.pz && el) {
   A.pz = document.createElement("div");
   A.pz.className = "pl-poison-overlay";
   A.pz.innerHTML = `<svg viewBox="0 0 92 98" width="100%" height="100%" preserveAspectRatio="none" style="overflow:visible"><path d="M 10,1 H 82 A 9,9 0 0 1 91,10 V 73 L 46,96 L 1,73 V 10 A 9,9 0 0 1 10,1 Z" fill="rgba(132,204,22,0.16)" stroke="#a3e635" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
   el.appendChild(A.pz);
  } else if (!pz && A.pz) { A.pz.remove(); A.pz = null; }
  if (A.pz) {
   if (now - A.tb > (240 / Math.min(pz, 3)) * mobMul) {
    A.tb = now;
    const sz = 4.2 + Math.random() * 4.8;
    auraPart(sr.left + 14 + Math.random() * Math.max(8, sr.width - 28), sr.bottom - 18, `width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ecfccb,#84cc16 60%,#3f6212);box-shadow:0 0 8px #84cc16`, (Math.random() - .5) * 16, -(30 + Math.random() * 32), 1150);
   }
  }
 });
 if (!anyActiveAura) {
  _auraHandle = null;
  return false;
 }
 return true;
}

function auraEnsureRunning() {
 if (SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
  if (_auraHandle) auraKillAll();
  return;
 }
 if (_auraHandle) return;
 if (typeof P === "undefined" || !P || !P.length) return;
 const hasAny = P.some(p => p && p.alive && (p.frost || p.slow > 0 || (p.fx && p.fx.some(x => x.blad || x.t === "p" || x.t === "b"))));
 if (!hasAny) return;
 if (window.FrameLimiter) {
  _auraHandle = FrameLimiter.loop(auraTick, { matchScoped: true, pauseWhenHidden: true });
 }
}
window.auraEnsureRunning = auraEnsureRunning;

function seatC(i) {
 const pEl = $("p" + i);
 if (!pEl) return { x: innerWidth / 2, y: innerHeight / 2, t: innerHeight / 2 };
 const av = pEl.querySelector(".pl-av-wrap") || pEl.querySelector(".pl-disc") || pEl;
 const r = av.getBoundingClientRect();
 const pr = pEl.getBoundingClientRect();
 return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: pr.top };
}
function fxBox(html, size, x, y) {
 const e = document.createElement("div");
 e.className = "fxs";
 e.style.cssText = `position:fixed;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;z-index:60;pointer-events:none;filter:drop-shadow(0 6px 10px #000a)`;
 if (!SETTINGS.blurGlow) e.style.filter = "none";
 e.innerHTML = html;
 (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(e);
 if (window.MatchCleanup) MatchCleanup.trackVfx(e);
 return e;
}
const an = (e, k, ms, o) => {
 if (!e || !e.animate) return sl(ms);
 if (window.MatchCleanup && e.parentNode && (e.parentNode.id === "vfx-layer" || e.classList.contains("fxs") || e.classList.contains("pt"))) {
  MatchCleanup.trackVfx(e);
 }
 e.style.willChange = "transform, opacity";
 return e.animate(k, { duration: ms, fill: "forwards", ...o }).finished
  .catch(() => {})
  .finally(() => {
   if (e && e.style) e.style.willChange = "";
   if (window.MatchCleanup && !e.isConnected) MatchCleanup.untrackVfx(e);
  });
};
function ring(x, y, col, sz) {
 const e = document.createElement("div");
 e.style.cssText = `position:fixed;left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;border:4px solid ${col};box-shadow:0 0 18px ${col};z-index:59;pointer-events:none`;
 (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(e);
 an(e, [{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(2.2)", opacity: 0 }], 520).then(() => e.remove());
}
function squash(i) { const e = $("p" + i); if (e && e.animate) e.animate([{ transform: "translate(-50%, -50%) scale(1, 1)" }, { transform: "translate(-50%, -50%) scale(1.22, .62)" }, { transform: "translate(-50%, -50%) scale(.94, 1.08)" }, { transform: "translate(-50%, -50%) scale(1, 1)" }], { duration: 480 }); }
function dizzy(i) {
 const D = seatC(i), st = [];
 for (let k = 0; k < 3; k++) { const q = fxBox(UI_IC.star, 20, D.x, D.t - 6); q.style.fontSize = "18px"; q.style.textAlign = "center"; q.style.filter = "none"; q.style.willChange = "transform, opacity"; st.push(q); }
 const t0 = performance.now();
 const step = now => {
  const t = now - t0;
  if (t > 1100 || !st[0].isConnected) { st.forEach(q => { q.style.willChange = ""; q.remove(); }); return false; }
  st.forEach((q, k) => { const a = t / 150 + k * 2.094; q.style.transform = `translate3d(${(Math.cos(a) * 34).toFixed(1)}px,${(Math.sin(a) * 9).toFixed(1)}px,0)`; q.style.opacity = t > 800 ? (1 - (t - 800) / 300).toFixed(2) : "1"; });
  return true;
 };
 if (window.FrameLimiter) FrameLimiter.animate(step);
 else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
const STICK_SVG = `<svg viewBox="0 0 40 40"><path d="M20 2V32" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="34" r="4.5" fill="#fff7d6"/></svg>`;

let _lastCrackAt = 0;
function crackTable() {
 const now = performance.now();
 if (now - _lastCrackAt < 300) return;
 _lastCrackAt = now;
 const target = $("tbl") || $("world") || $("stage");
 const st = target.getBoundingClientRect();
 const d = document.createElement("div");
 d.style.cssText = `position:fixed;left:${st.left}px;top:${st.top}px;width:${st.width}px;height:${st.height}px;border-radius:50%;overflow:hidden;pointer-events:none;z-index:7`;
 const paths = ["M50 50L38 22", "M50 50L70 14", "M50 50L80 60", "M50 50L28 74", "M50 50L14 48", "M38 22L30 8", "M70 14L84 4", "M80 60L94 74", "M28 74L18 92", "M14 48L2 40", "M70 14L62 2"];
 d.innerHTML = `<svg viewBox="0 0 100 100" style="width:100%;height:100%">${paths.map(p => `<path d="${p}" stroke="#fef3c7" stroke-width="1.4" fill="none" opacity=".9" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 3px #000)"/>`).join("")}</svg>`;
 document.body.appendChild(d);
 an(d, [{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "scale(1)", offset: .08 }, { opacity: 1, offset: .7 }, { opacity: 0 }], 2000).then(() => d.remove());
}
async function panFx(a, d, onHit) {
 const myGame = gameId;
 const A = seatC(a), D = seatC(d), dx = D.x - A.x, hy = D.t - 34 - A.y;
 const T = (x, y, sc, r) => `translate(${x}px,${y}px) scale(${sc}) rotate(${r}deg)`;
 const e = fxBox(PAN_SVG, 132, A.x, A.y);
 e.style.filter = "drop-shadow(0 0 14px #fbbf24) drop-shadow(0 6px 10px #000a)";
 snd("swap");
 await an(e, [{ transform: "scale(.2) rotate(50deg)", opacity: 0 }, { transform: "scale(1.25) rotate(-95deg)", opacity: 1 }], 280, { easing: "cubic-bezier(.2,1.4,.4,1)" });
 if (myGame !== gameId) return;
 ring(A.x, A.y, "#fde68a", 90);
 await an(e, [{ transform: "scale(1.25) rotate(-95deg)" }, { transform: T(dx * .05, -30, 1.45, -135) }], 220, { easing: "ease-out" });
 if (myGame !== gameId) return;
 const stop = trail(e, "#fbbf24");
 await an(e, [{ transform: T(dx * .05, -30, 1.45, -135) }, { transform: T(dx * .55, hy - 150, 1.6, -335), offset: .55 }, { transform: T(dx, hy - 110, 1.55, -430) }], 380, { easing: "ease-in" });
 if (myGame !== gameId) return;
 snd("throw");
 await an(e, [{ transform: T(dx, hy - 110, 1.55, -430) }, { transform: T(dx, hy, 1.25, -560) }], 140, { easing: "cubic-bezier(.6,0,1,.5)" });
 if (myGame !== gameId) return;
 stop();
 onHit();
 const ix = D.x, iy = D.t + 4;
 starburst(ix, iy, "#fde68a", 170);
 sparkBurst(ix, iy, ["#ffffff", "#fde68a", "#fbbf24"], 28, 140);
 shock(ix, iy + 10, "#fde68a", 140);
 ring(ix, iy, "#ffffff", 120);
 MatchCleanup.setTimeout(() => ring(ix, iy, "#fde68a", 150), 110);
 squash(d); burst(d, "#fde68a"); burst(d, "#ffffff");
 snd("stun"); bell(); pop(d, "ДЗИНЬ!", "#fde68a"); dizzy(d);
 await an(e, [{ transform: T(dx, hy, 1.25, -560) }, { transform: T(dx, hy - 7, 1.34, -546) }, { transform: T(dx, hy, 1.25, -572) }, { transform: T(dx, hy - 4, 1.3, -554) }, { transform: T(dx, hy, 1.25, -560) }], 260);
 if (myGame !== gameId) return;
 const stop2 = trail(e, "#fbbf24");
 await an(e, [{ transform: T(dx, hy, 1.25, -560) }, { transform: T(dx + 60, hy - 70, 1.2, -700), opacity: 1, offset: .35 }, { transform: T(dx + 95, hy + 130, 1, -830), opacity: 0 }], 620, { easing: "ease-in" });
 if (myGame !== gameId) return;
 stop2(); e.remove();
}
async function drumFx(a, d, onHit) {
 const myGame = gameId;
 const A = seatC(a), D = seatC(d), cy = A.y - 80, dx = D.x - A.x, hy = D.t - 18 - cy;
 const e = fxBox(DRUM_SVG, 132, A.x, cy);
 const glow = k => `drop-shadow(0 0 ${12 + k * 4}px #f87171) drop-shadow(0 6px 10px #000a)`;
 e.style.filter = glow(0);
 const sticks = [-1, 1].map(sg => { const q = fxBox(STICK_SVG, 96, A.x + sg * 46, cy - 72); q.style.rotate = (-sg * 28) + "deg"; q.style.filter = "drop-shadow(0 0 8px #fde68a)"; return q; });
 await an(e, [{ transform: "scale(.1)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1, offset: .7 }, { transform: "scale(1)", opacity: 1 }], 300);
 if (myGame !== gameId) return;
 const gaps = [170, 150, 130, 115, 100, 90];
 for (let k = 0; k < 6; k++) {
 const c = k % 2 ? "#fde68a" : "#f87171", st = sticks[k % 2], sg = k % 2 ? 1 : -1;
 if (st.animate) st.animate([{ translate: "0 0" }, { translate: `${-sg * 6}px 36px`, rotate: (sg * -8) + "deg" }, { translate: "0 0" }], { duration: 200, easing: "ease-in" });
 await sl(gaps[k] - 20);
 if (myGame !== gameId) return;
 snd("hit", 10 + k * 4); snd("thud");
 ring(A.x, cy, c, 90 + k * 8); shock(A.x, cy + 40, c, 110 + k * 12); burst(a, c);
 sparkBurst(A.x, cy + 10, [c, "#ffffff"], 6 + k, 60 + k * 10);
 notes(A.x, cy - 20, c, k > 3 ? 2 : 1);
 e.style.filter = glow(k + 1);
 await an(e, [{ transform: "scale(1)" }, { transform: `scale(${1.1 + k * .03}) rotate(${k % 2 ? -5 : 5}deg)`, offset: .35 }, { transform: "scale(1)" }], Math.max(110, gaps[k] + 20));
 if (myGame !== gameId) return;
 }
 sticks.forEach(q => q.remove());
 await an(e, [{ transform: "scale(1)" }, { transform: "scale(1.4) rotate(-22deg)" }], 220);
 if (myGame !== gameId) return;
 const stop = trail(e, "#f87171");
 await an(e, [{ transform: "scale(1.4) rotate(-22deg)" }, { transform: `translate(${dx}px,${hy}px) scale(1.4) rotate(520deg)` }], 420, { easing: "cubic-bezier(.5,0,1,.6)" });
 if (myGame !== gameId) return;
 stop(); e.remove();
 onHit();
 const px = D.x, py = D.t - 20, cols = ["#b91c1c", "#fef3c7", "#7c2d12", "#fde68a"];
 for (let k = 0; k < 16; k++) {
 const q = document.createElement("div"), w = 8 + Math.random() * 12;
 q.style.cssText = `position:fixed;left:${px}px;top:${py}px;width:${w}px;height:${w * .5}px;background:${cols[k % 4]};clip-path:polygon(0 0,100% 30%,70% 100%);z-index:61;pointer-events:none`;
 document.body.appendChild(q);
 const ang = -Math.PI * Math.random(), v = 60 + Math.random() * 110;
 an(q, [{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * v}px,${Math.sin(ang) * v - 20}px) rotate(${Math.random() * 400}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(ang) * v * 1.4}px,${Math.sin(ang) * v + 120}px) rotate(${Math.random() * 800}deg)`, opacity: 0 }], 900, { easing: "ease-out" }).then(() => q.remove());
 }
 starburst(px, py + 12, "#f87171", 190);
 sparkBurst(px, py + 12, ["#ffffff", "#fde68a", "#f87171"], 30, 150);
 shock(px, py + 34, "#f87171", 160);
 notes(px, py, "#fecaca", 3);
 crackTable();
 squash(d); ring(px, D.t + 10, "#f87171", 140); burst(d, "#fef3c7"); burst(d, "#f87171");
 snd("thud"); pop(d, "ТРЯСК!", "#fca5a5"); dizzy(d);
 await sl(450);
}
function bloodFx(i) {
 return new Promise(res => {
 const st = [];
 for (let k = 0; k < 3; k++) { const q = fxBox(SVG_IC.r, 30, 0, 0); q.style.left = "0"; q.style.top = "0"; q.style.willChange = "transform"; q.style.filter = "drop-shadow(0 0 10px #ef4444)"; q.style.zIndex = 62; st.push(q); }
 const pl = $("p" + i);
 if (pl && pl.animate) pl.animate([{ filter: "drop-shadow(0 0 0px #ef4444)" }, { filter: "drop-shadow(0 0 18px #ef4444)" }, { filter: "drop-shadow(0 0 0px #ef4444)" }], { duration: 2600 });
 snd("poison");
 const T0 = performance.now(), TT = 2600;
 const step = now => {
  const t = now - T0;
  if (t >= TT || !st[0].isConnected) { st.forEach(q => { q.style.willChange = ""; q.remove(); }); burst(i, "#ef4444"); burst(i, "#fecaca"); res(); return false; }
  const C = seatC(i), grow = Math.min(1, t / 400), out = t > TT - 500 ? (t - (TT - 500)) / 500 : 0;
  const Rr = 66 * grow * (1 - out) + 4;
  st.forEach((q, k) => {
   const a = t / 260 + k * 2.094;
   const x = C.x + Math.cos(a) * Rr - 15;
   const y = C.y + Math.sin(a) * Rr * .6 - 15;
   q.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${((.6 + .5 * grow) * (1 - out * .7)).toFixed(2)}) rotate(${Math.round(t / 3 + k * 40)}deg)`;
  });
  return true;
 };
 if (window.FrameLimiter) FrameLimiter.animate(step);
 else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
 });
}
function legendFx(c) {
 const d = document.createElement("div");
 d.style.cssText = "position:fixed;inset:0;z-index:75;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:hidden;background:radial-gradient(circle,#ffd70055 0%,#0a0514ee 70%);text-align:center";
 d.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:200vmax;height:200vmax;margin:-100vmax 0 0 -100vmax;background:repeating-conic-gradient(#ffd7002e 0 7deg,transparent 7deg 20deg);animation:winSpin 6s linear infinite"></div><div class="fxs" style="position:relative;width:110px;height:110px;filter:drop-shadow(0 0 30px #ffd700)">${iconFor(c)}</div><b style="position:relative;font:900 clamp(30px,10vw,56px) var(--font-display);letter-spacing:.1em;color:#fff3c4;text-shadow:0 0 22px #ffc83d,0 0 50px #ffae00,0 4px 0 #6b4300">ЛЕГЕНДАРНА!</b><span style="position:relative;font:700 18px var(--font-display);letter-spacing:.2em;color:#ffe9a0;text-transform:uppercase;text-shadow:0 2px 8px #000">${cardName(c)}</span>`;
 document.body.appendChild(d); snd("thunder");
 if (!d.animate) { MatchCleanup.setTimeout(() => d.remove(), 1400); return sl(1400); }
 const k = d.children;
 k[1].animate([{ transform: "scale(.2) rotate(-90deg)", opacity: 0 }, { transform: "scale(1.25) rotate(8deg)", opacity: 1, offset: .5 }, { transform: "scale(1) rotate(0)" }], { duration: 700, easing: "ease-out" });
 k[2].animate([{ transform: "scale(2.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, delay: 150, fill: "backwards", easing: "cubic-bezier(.2,1.6,.4,1)" });
 bigImpact(40);
 return d.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .82 }, { opacity: 0 }], 1500).finished.then(() => d.remove()).catch(() => d.remove());
}
let _lastBigImpact = { t: 0, v: 0, anims: [] };
function bigImpact(v) {
 HS += Math.min(180, 55 + v * 2);
 if (!SETTINGS.shake || matchMedia("(prefers-reduced-motion: reduce)").matches || SETTINGS.vfxLevel === "minimal") return;
 const now = performance.now();
 if (now - _lastBigImpact.t < 100 && v <= _lastBigImpact.v) return;
 _lastBigImpact.anims.forEach(a => { try { a.cancel(); } catch (e) {} });
 _lastBigImpact.anims = [];
 _lastBigImpact.t = now;
 _lastBigImpact.v = v;

 const lvl = SETTINGS.vfxLevel === "full" ? 1 : 0.6;
 const amp = Math.min(16, 4.5 + v * 0.28) * lvl;
 const rot = Math.min(0.65, 0.16 + v * 0.012) * lvl;
 const punch = 1 + Math.min(0.022, v * 0.00055) * lvl;
 const dur = Math.min(460, 300 + v * 4);
 const steps = [0, -1, 0.85, -0.65, 0.45, -0.25, 0.12, 0];

 const registerAnim = (anim) => {
  if (!anim) return;
  _lastBigImpact.anims.push(anim);
  const release = MatchCleanup.onDestroy(() => { try { anim.cancel(); } catch (e) {} });
  anim.finished.then(release, release);
 };

 const stage = $("stage");
 if (stage && stage.animate) {
  registerAnim(stage.animate(steps.map((k, idx) => {
   const s = idx === 1 ? punch : (idx === 2 ? 1 + (punch - 1) * 0.45 : 1);
   return {
    transform: `translate3d(${(k * amp).toFixed(2)}px,${(-k * amp * 0.58).toFixed(2)}px,0) rotate(${(k * rot).toFixed(3)}deg) scale(${s.toFixed(4)})`
   };
  }), { duration: dur, easing: "ease-out" }));
 }

 const tbl = $("table");
 if (tbl && tbl.animate) {
  const tAmp = amp * 0.45;
  registerAnim(tbl.animate([0, -0.8, 0.55, -0.3, 0].map(k => ({
   transform: `translate3d(${(-k * tAmp).toFixed(2)}px,${(k * tAmp * 0.4).toFixed(2)}px,0)`
  })), { duration: 240, easing: "ease-out" }));
 }
}

function hitSeatRecoil(y, v) {
 const seat = $("p" + y);
 if (!seat || !seat.animate) return;
 for (const prev of seat.getAnimations()) {
  if (prev.id === "dc-recoil") prev.cancel();
 }
 if (SETTINGS.shake) {
  const lvl = SETTINGS.vfxLevel === "full" ? 1 : 0.65;
  const amp = Math.min(13, 3.5 + v * 0.24) * lvl;
  const dur = Math.min(400, 250 + v * 3.5);
  const b = "translate(-50%, -50%) ";
  const rec = seat.animate([
   { transform: b + "translate3d(0,0,0) scale(1,1)" },
   { transform: b + `translate3d(${(-amp).toFixed(1)}px,${(amp * 0.35).toFixed(1)}px,0) scale(0.93,1.05)`, offset: 0.16 },
   { transform: b + `translate3d(${(amp * 0.72).toFixed(1)}px,${(-amp * 0.25).toFixed(1)}px,0) scale(1.04,0.97)`, offset: 0.38 },
   { transform: b + `translate3d(${(-amp * 0.38).toFixed(1)}px,0,0) scale(0.985,1.015)`, offset: 0.64 },
   { transform: b + "translate3d(0,0,0) scale(1,1)" }
  ], { id: "dc-recoil", duration: dur, easing: "ease-out" });
  const rel = MatchCleanup.onDestroy(() => { try { rec.cancel(); } catch (e) {} });
  rec.finished.then(rel, rel);
 }
 const inner = seat.querySelector(".pl-inner") || seat;
 if (inner && inner.animate) {
  for (const prev of inner.getAnimations()) {
   if (prev.id === "dc-hitflash") prev.cancel();
  }
  const fl = inner.animate([
   { filter: "brightness(1.75) saturate(1.35)" },
   { filter: "brightness(1) saturate(1)" }
  ], { id: "dc-hitflash", duration: 240, easing: "ease-out" });
  const relF = MatchCleanup.onDestroy(() => { try { fl.cancel(); } catch (e) {} });
  fl.finished.then(relF, relF);
 }
}

function hit(y, v, card, beat = 0, soundCard = card) {
 if (v > 0) {
 SESSION_PREV_DMG[y] = true;
 if (P[y]) {
  P[y].tookNextDmg = true;
  P[y].curRoundDmgTaken = (P[y].curRoundDmgTaken || 0) + v;
 }
 }
 const calm = SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches;
 if (v > 0 && !calm) {
  hitSeatRecoil(y, v);
  if (v >= 22) {
   bigImpact(v);
  } else if (SETTINGS.shake) {
   const lvl = SETTINGS.vfxLevel === "full" ? 1 : 0.65;
   const amp = Math.min(5.5, 2 + v * 0.18) * lvl;
   const stage = $("stage");
   if (stage && stage.animate) {
    const stAnim = stage.animate([
     { transform: "translate3d(0,0,0) scale(1)" },
     { transform: `translate3d(${(-amp).toFixed(2)}px,${(amp * 0.45).toFixed(2)}px,0) scale(1.007)`, offset: 0.25 },
     { transform: `translate3d(${(amp * 0.55).toFixed(2)}px,${(-amp * 0.25).toFixed(2)}px,0) scale(1)`, offset: 0.6 },
     { transform: "translate3d(0,0,0) scale(1)" }
    ], { duration: 220, easing: "ease-out" });
    const relS = MatchCleanup.onDestroy(() => { try { stAnim.cancel(); } catch (e) {} });
    stAnim.finished.then(relS, relS);
   }
   const tbl = $("table");
   if (tbl && tbl.animate) {
    const tAmp = amp * 0.5;
    const tbAnim = tbl.animate([
     { transform: "translate3d(0,0,0)" },
     { transform: `translate3d(${(tAmp).toFixed(2)}px,${(-tAmp * 0.35).toFixed(2)}px,0)`, offset: 0.3 },
     { transform: "translate3d(0,0,0)" }
    ], { duration: 190, easing: "ease-out" });
    const relT = MatchCleanup.onDestroy(() => { try { tbAnim.cancel(); } catch (e) {} });
    tbAnim.finished.then(relT, relT);
   }
  }
  if (v >= 35 && SETTINGS.vfxLevel === "full") crackTable();
  ghostFlash(y, v);
  const accentCol = (card && window.DCARD_RITES && typeof window.DCARD_RITES.color === "function")
   ? window.DCARD_RITES.color(card, false)
   : "#ff5555";
  if (card) DCARD_RITES.impact(y, card);
  const C = seatC(y);
  ring(C.x, C.y, accentCol, Math.min(176, 76 + v * 2.4));
  sparkBurst(
   C.x,
   C.y,
   [accentCol, "#ff5555", "#fff7d6"],
   Math.min(26, Math.max(8, Math.round(6 + v * 0.48))),
   Math.min(132, 62 + v * 1.8)
  );
  if (v >= 24) shock(C.x, C.y, accentCol, Math.min(165, 92 + v * 1.8));
  if (!card) burst(y, "#ff5555");
  if (typeof tablePulseFx === "function") tablePulseFx(v >= 25 ? "#fb7185" : accentCol, v >= 22);
  if ($("fl") && $("fl").animate) {
   const peakOp = y === 0 ? Math.min(0.72, 0.34 + v * 0.011) : Math.min(0.42, 0.18 + v * 0.007);
   const flDur = y === 0 ? Math.min(600, 420 + v * 4) : Math.min(440, 320 + v * 3);
   $("fl").animate([{ opacity: peakOp }, { opacity: 0 }], { duration: flDur });
  }
 }
 pop(y, "−" + v, "#ff6b6b", "damage");
 if (soundCard && v > 0) snd("cardMotif",{card:soundCard,beat,power:v});
 else snd(v > 0 ? "damage" : "shield", { intensity: v, isSelf: y === 0 });
 if (v >= 22 && typeof window.triggerBotCombatEmote === "function") {
   window.triggerBotCombatEmote(y, v);
 }
}

const getTcOff = () => (innerWidth < 520 ? 42 : 68);
function throwCard(p, c, slot, hid) {
 const tb = $("table");
 const seatEl = $("p" + p);
 if (!tb || !seatEl || !P[p]) return;
 const tcOff = getTcOff();
 const w = document.createElement("div");
 w.className = "tc";
 w.style.left = `calc(50% + ${slot ? tcOff : -tcOff}px)`;
 w.style.top = "50%";
 const activeCb = typeof getPlayerCardBackId === "function" ? getPlayerCardBackId() : (P[p].cardBack || null);
 const e = hid ? hidEl(c, activeCb) : cardEl(c, p);
 const l = document.createElement("div");
 l.className = "who";
 l.textContent = (slot ? "ЗАХ: " : "АТК: ") + P[p].name;
 w.append(e, l);
 tb.appendChild(w);
 const tilt = slot ? 6 : -6, col = hid ? (slot ? "#8fd0ff" : "#ff8a80") : R[c.r].c;
 const myGame = gameId;
 w.style.transform="translate(-50%,-50%) rotate("+tilt+"deg)";
 const land = () => { if (myGame !== gameId || !w.isConnected) return; w.classList.add("landed"); if (!hid) DCARD_RELICS.play(e,true); impact(w, col, !"dphg".includes(c.t)); };
 if (w.animate && SETTINGS.vfxLevel !== "minimal" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
 const tr = tb.getBoundingClientRect(), sr = seatEl.getBoundingClientRect();
 const dx = sr.left + sr.width / 2 - (tr.left + tr.width / 2 + (slot ? tcOff : -tcOff)), dy = sr.top + sr.height / 2 - (tr.top + tr.height / 2);
 const flip = slot ? 1 : -1;
 const count = hid ? 0 : (c.r||0);
 const arc=(x,y,z,rx,ry,rz)=>"translate(-50%,-50%) perspective(680px) translate3d("+x+"px,"+y+"px,"+z+"px) rotateX("+rx+"deg) rotateY("+ry+"deg) rotateZ("+rz+"deg)";
 const flight=w.animate([
   {transform:arc(dx,dy,-185,32,flip*33,tilt*4),opacity:0},
   {transform:arc(dx*.72,dy*.72-22,14,17,flip*22,tilt*2.7),opacity:1,offset:.25},
   {transform:arc(dx*.24,dy*.24-34,85+count*7,-14,flip*-13,tilt*1.65),opacity:1,offset:.55},
   {transform:arc(0,0,0,0,0,tilt),opacity:1,offset:.91},
   {transform:arc(0,0,7,1,0,tilt),opacity:1,offset:.96},
   {transform:arc(0,0,0,0,0,tilt),opacity:1}
 ],{duration:slot?610:710,easing:"cubic-bezier(.24,.6,.38,1)"});
 const release=MatchCleanup.onDestroy(()=>flight.cancel());
 flight.finished.then(()=>{release();land()},release);
 } else land();
 T[p] = { e };
}

function impact(w, col, sp) {
 snd("cardSlam");
 if (SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
 const r = w.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
 if (!w.animate) return;
 const ring = document.createElement("div");
 ring.className = "pt";
 ring.style.cssText = `left:${x - 30}px;top:${y - 30}px;width:60px;height:60px;border-radius:50%;border:3px solid ${col};background:none;box-shadow:0 0 18px ${col}`;
 _vfxTrack(ring);
 ring.animate([{ transform: "scale(.4)", opacity: .9 }, { transform: "scale(4.5)", opacity: 0 }], { duration: 650, easing: "ease-out" }).finished.then(() => ring.remove(), () => ring.remove());
 for (let k = 0; k < (SETTINGS.vfxLevel==="full"?(innerWidth<=767?8:14):5); k++) {
 const d = document.createElement("div");
 d.className = "pt";
 d.style.cssText = `left:${x}px;top:${y + 30}px;background:${col}`;
 _vfxTrack(d);
 const a = Math.random() * Math.PI - Math.PI, m = 40 + Math.random() * 60;
 d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * m}px,${Math.abs(Math.sin(a)) * -m * .5}px) scale(0)`, opacity: 0 }], { duration: 500 + Math.random() * 300 }).finished.then(() => d.remove(), () => d.remove());
 }
 if (SETTINGS.shake && SETTINGS.vfxLevel==="full") $("stage").animate([{ transform: "translate(0,0) scale(1)" }, { transform: "translate(0,5px) scale(1.012)" }, { transform: "translate(0,-2px)" }, { transform: "translate(0,0) scale(1)" }], { duration: 320 });
 if (typeof tablePulseFx === "function") tablePulseFx(col, sp);
}

function strikeArrow(x, y, col) {
 const svg = $("arrows");
 const world = $("world");
 if (!svg || !world) return;
 const S = world.offsetWidth || 300;
 if (svg.getAttribute("viewBox") !== `0 0 ${S} ${S}`) {
  svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
 }
 let x1, y1, x2, y2;
 if (typeof getPlayerPos === "function") {
  [x1, y1] = getPlayerPos(x, S);
  [x2, y2] = getPlayerPos(y, S);
 } else {
  const r = svg.getBoundingClientRect();
  const sx = r.width ? S / r.width : 1, sy = r.height ? S / r.height : 1;
  const A = seatC(x), B = seatC(y);
  x1 = (A.x - r.left) * sx; y1 = (A.y - r.top) * sy;
  x2 = (B.x - r.left) * sx; y2 = (B.y - r.top) * sy;
 }
 const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, pd = 48, hl = 24;
 const tx = x2 - ux * pd, ty = y2 - uy * pd, bx = tx - ux * hl, by = ty - uy * hl;
 const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
 g.classList.add("strike-arrow-g");
 g.style.filter = `drop-shadow(0 0 7px ${col})`;
 g.innerHTML = `<line x1="${x1 + ux * pd}" y1="${y1 + uy * pd}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><polygon points="${tx},${ty} ${bx - uy * 13},${by + ux * 13} ${bx + uy * 13},${by - ux * 13}" fill="${col}"/>`;
 svg.appendChild(g);
 if (g.animate) g.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 950 }).finished.then(() => g.remove(), () => g.remove()); else MatchCleanup.setTimeout(() => g.remove(), 900);
}

async function reveal(p, c) {
 const myGame = gameId;
 const slot = T[p], old = slot?.e;
 if (!old) return;
 const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches && SETTINGS.vfxLevel !== "minimal";
 snd("cardFlip");
 if (animate) {
   old.animate?.([{transform:"perspective(500px) rotateY(0)"},{transform:"perspective(500px) translateY(-6px) rotateY(-90deg)"}],{duration:140,easing:"ease-in",fill:"forwards"});
   await sl(140);
   if (myGame !== gameId || T[p] !== slot || !old.isConnected) return;
 }
 const face = cardEl(c,p);
 old.replaceWith(face);
 slot.e = face;
 if (animate) {
   DCARD_RELICS.play(face,true);
   face.animate?.([{transform:"perspective(500px) translateY(-6px) rotateY(90deg)"},{transform:"perspective(500px) rotateY(0)"}],{duration:180,easing:"ease-out"});
   await sl(180);
   if (myGame !== gameId) return;
 }
}
function addFx(i, c, half, casterIdx = -1) {
 const isBasilisk = c.t === "p" && casterIdx >= 0 && typeof hasRelic === "function" && hasRelic(casterIdx, "fang_basilisk");
 const extraDur = isBasilisk ? 1 : 0;
 let regVal = healAmt(DCARD_REGEN_TICK[c.r], c);
 if (c.t === "g" && typeof hasRelic === "function" && hasRelic(i, "cup_asclepius")) {
   regVal = Math.round(regVal * 1.2);
 }
 P[i].fx.push({ t: c.t, v: c.t === "p" ? Math.ceil(DCARD_POISON_TICK[c.r] * (half ? 0.5 : 1)) : regVal, left: DUR[c.r] + durBonus() + extraDur, uncurable: isBasilisk });
 pop(i, c.t === "p" ? (isBasilisk ? "ОТРУТА ВАСИЛІСКА!" : "ОТРУЄНИЙ") : "ВІДНОВЛЕННЯ", c.t === "p" ? "#8bd35a" : "#4ade80");
 burst(i, c.t === "p" ? "#8bd35a" : "#4ade80");
 snd("cardMotif",{card:c,heal:c.t==="g"});
 upd();
}

function suitFx(S) {
 const idx = SUITS.indexOf(S), d = document.createElement("div");
 d.style.cssText = "position:fixed;inset:0;z-index:72;pointer-events:none;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#064e3be6,#020a06f7);border-top:9vh solid #000;border-bottom:9vh solid #000";
 const ring = document.createElement("div");
 ring.style.cssText = "position:relative;width:230px;height:230px;border-radius:50%;border:3px solid #fbbf24;box-shadow:0 0 40px #fbbf2466,inset 0 0 40px #fbbf2433";
 const tr = [], gl = SUITS.map((q, k) => {
 const g = document.createElement("div"), a = k * Math.PI / 2;
 tr[k] = `translate(${Math.sin(a) * 82}px,${-Math.cos(a) * 82}px)`;
 g.innerHTML = q.icon || UI_IC.suitSpade;
 g.style.cssText = `position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;display:flex;align-items:center;justify-content:center;color:${q.c};filter:drop-shadow(0 0 16px ${q.c});transform:${tr[k]}`;
 const svgEl = g.querySelector("svg");
 if (svgEl) { svgEl.style.width = "48px"; svgEl.style.height = "48px"; }
 ring.appendChild(g); return g;
 });
 const ar = document.createElement("div");
 ar.style.cssText = "position:absolute;left:50%;top:50%;width:6px;height:100px;margin:-100px 0 0 -3px;transform-origin:50% 100%;background:linear-gradient(#fde047,#f59e0b);border-radius:3px;box-shadow:0 0 14px #fbbf24";
 const nm = document.createElement("div");
 nm.style.cssText = "position:absolute;left:0;right:0;bottom:11vh;text-align:center;font:900 30px/1 var(--font-display);letter-spacing:3px";
 ring.appendChild(ar); d.append(ring, nm); document.body.appendChild(d); snd("swap");
 if (ring.animate) {
 ring.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 300, easing: "ease-out" });
 ar.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${720 + idx * 90}deg)` }], { duration: 700, easing: "cubic-bezier(.1,.8,.25,1)", fill: "forwards" });
 }
 return new Promise(r => MatchCleanup.setTimeout(() => {
 snd("shield"); ar.style.opacity = .3;
 gl.forEach((g, k) => { if (k !== idx) g.style.opacity = .08; });
 nm.innerHTML = `<span style="display:inline-flex;align-items:center;gap:10px;justify-content:center">${S.icon || ""}<span>${S.n}</span></span>`; nm.style.color = S.c; nm.style.textShadow = "0 0 20px " + S.c;
 if (gl[idx].animate) gl[idx].animate([{ transform: tr[idx] + " scale(1)" }, { transform: tr[idx] + " scale(4.5)", opacity: 1 }], { duration: 500, fill: "forwards", easing: "ease-out" });
 MatchCleanup.setTimeout(() => { d.remove(); r(); }, 520);
 }, 700));
}

async function spikeFx(a, d, onHit) {
 const myGame = gameId;
 const C = seatC(d), e = document.createElement("div");
 e.innerHTML = `<svg viewBox="0 0 40 120"><path d="M20 118L4 30 20 2l16 28z" fill="#1f2937" stroke="#a78bfa" stroke-width="2.5"/><path d="M20 116V6" stroke="#e5e7eb" stroke-width="1.5"/></svg>`;
 e.style.cssText = `position:fixed;left:${C.x - 40}px;top:${C.y - 170}px;width:80px;height:240px;z-index:63;pointer-events:none;filter:drop-shadow(0 0 16px #a78bfa)`;
 document.body.appendChild(e); snd("slice");
 if (e.animate) await e.animate([{ transform: "translateY(-80vh) scale(.6)", opacity: 0 }, { transform: "translateY(0) scale(1.1)", opacity: 1, offset: .7 }, { transform: "translateY(8px) scale(1)", opacity: 1 }], { duration: 420, easing: "ease-in" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 onHit(); snd("shatter"); crackTable();
 shock(C.x, C.y, "#a78bfa", 180); sparkBurst(C.x, C.y, ["#a78bfa", "#fff", "#ef4444"], 24, 110); starburst(C.x, C.y, "#7c3aed", 120);
 pop(d, "−40 HP ПІКА (ПРОБИВ)", "#f87171"); bigImpact(40);
 if (e.animate) await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).finished.catch(() => {});
 if (myGame !== gameId) return;
 e.remove();
}

async function mjolFx(a, d, onHit) {
 const myGame = gameId;
 const A0 = seatC(a), D = seatC(d), W = innerWidth, H = innerHeight;
 const bars = document.createElement("div"), h = document.createElement("div"), cl = document.createElement("div");
 bars.style.cssText = "position:fixed;inset:0;z-index:2;pointer-events:none;border-top:9vh solid #000;border-bottom:9vh solid #000;background:#020617aa";
 cl.style.cssText = `position:fixed;left:${D.x - 150}px;top:${D.y - 130}px;width:300px;height:110px;z-index:69;pointer-events:none;opacity:0;background:radial-gradient(ellipse,#0f172a,#334155cc 55%,transparent 72%)`;
 h.innerHTML = SVG_IC.o;
 h.style.cssText = "position:fixed;left:0;top:0;width:130px;height:130px;margin:-65px 0 0 -65px;z-index:71;pointer-events:none;will-change:transform;opacity:0;filter:drop-shadow(0 0 22px #38bdf8)";
 document.body.append(bars, cl, h); snd("thunder");
 if (bars.animate) bars.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
 const sgn = A0.x < W / 2 ? 1 : -1;
 const P0 = [A0.x, A0.y], P1 = [(A0.x + D.x) / 2 + sgn * 170, Math.min(A0.y, D.y) - H * .5], P2 = [D.x, D.y];
 const pos = e => [(1 - e) * (1 - e) * P0[0] + 2 * (1 - e) * e * P1[0] + e * e * P2[0], (1 - e) * (1 - e) * P0[1] + 2 * (1 - e) * e * P1[1] + e * e * P2[1]];
 const T = 680, t0 = performance.now(); let cleansed = false, lastTrail = 0, fin;
 await new Promise(res => {
  const step = now => {
   if (!h.isConnected) { res(); return false; }
   const u = Math.min(1, (now - t0) / T), e = Math.pow(u, 2.1), p = pos(e);
   const rot = -200 + 1260 * e, sc = .55 + 1.05 * e;
   fin = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(2)})`;
   h.style.transform = fin; h.style.opacity = Math.min(1, u * 8);
   if (now - lastTrail > 40) { lastTrail = now; sparkBurst(p[0], p[1], ["#7dd3fc", "#e0f2fe"], 2, 25); }
   if (u > .45 && !cleansed) {
    cleansed = true; cl.style.opacity = 1; snd("shatter");
    P[d].fx = P[d].fx.filter(x => x.t === "p" || x.t === "b"); P[d].thorn = 0; upd();
    const C = seatC(d); frostShards(C.x, C.y - 20, 14, 80); pop(d, "ОЧИЩЕННЯ", "#38bdf8");
   }
   if (u >= 1) { h.style.willChange = ""; res(); return false; }
   return true;
  };
  if (window.FrameLimiter) FrameLimiter.animate(step);
  else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
 });
 if (myGame !== gameId) return;
 onHit();
 const fl = document.createElement("div");
 fl.style.cssText = "position:fixed;inset:0;z-index:75;pointer-events:none;background:radial-gradient(circle,#fff 0,#e0f2fe 40%,#7dd3fc 100%)";
 const jit = n => (Math.random() - .5) * n;
 let bd = `M${D.x + jit(40)} -20`, y = -20;
 const steps = 9, br = [];
 for (let k = 1; k <= steps; k++) {
 y = -20 + (D.y + 20) * k / steps;
 const x = k === steps ? D.x : D.x + jit(70 * (1 - k / steps) + 8);
 bd += `L${x.toFixed(1)} ${y.toFixed(1)}`;
 if (k > 2 && k < steps && Math.random() < .6) br.push(`M${x.toFixed(1)} ${y.toFixed(1)}l${jit(150).toFixed(1)} ${(30 + Math.random() * 60).toFixed(1)}l${jit(60).toFixed(1)} ${(20 + Math.random() * 40).toFixed(1)}`);
 }
 const bz = document.createElement("div");
 bz.style.cssText = "position:fixed;inset:0;z-index:76;pointer-events:none;filter:drop-shadow(0 0 14px #38bdf8)";
 bz.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g fill="none" stroke-linejoin="bevel" stroke-linecap="round"><path d="${bd}${br.join("")}" stroke="#38bdf8" stroke-width="11" opacity=".55"/><path d="${bd}" stroke="#fff" stroke-width="4"/><path d="${br.join("")}" stroke="#e0f2fe" stroke-width="2"/></g></svg>`;
 document.body.append(fl, bz);
 const C = seatC(d);
 crackTable(); bigImpact(45);
 shock(C.x, C.y, "#ffffff", 150); MatchCleanup.setTimeout(() => shock(C.x, C.y, "#7dd3fc", 250), 70); MatchCleanup.setTimeout(() => shock(C.x, C.y, "#38bdf8", 340), 150);
 sparkBurst(C.x, C.y, ["#38bdf8", "#fde047", "#fff"], 34, 140); frostShards(C.x, C.y, 22, 130); starburst(C.x, C.y, "#bae6fd", 150);
 shake($("p" + d));
 const bx = D.x + (A0.x - D.x) * .25, by = D.y - 110;
 const rb = h.animate ? h.animate([
 { transform: fin, opacity: 1 },
 { transform: `translate(${bx}px,${by}px) rotate(1500deg) scale(1.25)`, opacity: 1, offset: .5, easing: "cubic-bezier(.5,0,.9,.5)" },
 { transform: `translate(${bx + sgn * 40}px,${by + 80}px) rotate(1700deg) scale(.9)`, opacity: 0 }
 ], { duration: 520, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" }).finished.catch(() => {}) : sl(520);
 an(fl, [{ opacity: 1 }, { opacity: 0 }], 360).then(() => fl.remove());
 an(bz, [{ opacity: 1 }, { opacity: .2, offset: .25 }, { opacity: 1, offset: .4 }, { opacity: 0 }], 380).then(() => bz.remove());
 await rb;
 if (myGame !== gameId) return;
 h.remove(); cl.remove();
 await an(bars, [{ opacity: 1 }, { opacity: 0 }], 200);
 if (myGame !== gameId) return;
 bars.remove();
}

async function thornFx(i) {
 const myGame = gameId;
 const pl = $("p" + i);
 const r = pl ? pl.getBoundingClientRect() : { left: 0, top: 0, width: 96, height: 112 };
 const C = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
 const pad = 26, W = r.width + pad * 2, H = r.height + pad * 2, cx = W / 2, cy = H / 2;
 const vg = document.createElement("div"), s = document.createElement("div");
 vg.style.cssText = `position:fixed;inset:0;z-index:61;pointer-events:none;background:radial-gradient(circle at ${C.x}px ${C.y}px,#e11d4833 0,#00000088 38%,#1a0004dd 100%)`;
 s.style.cssText = `position:fixed;left:${r.left - pad}px;top:${r.top - pad}px;width:${W}px;height:${H}px;z-index:62;pointer-events:none;filter:drop-shadow(0 0 12px #e11d48)`;
 const defs = `<defs><linearGradient id="thS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050506"/><stop offset=".3" stop-color="#3f3f46"/><stop offset=".48" stop-color="#b4b4be"/><stop offset=".66" stop-color="#27272a"/><stop offset="1" stop-color="#050506"/></linearGradient></defs>`;
 const shieldHalfW = (t) => {
  const baseHw = r.width * 0.48;
  if (t < 0.24) return baseHw * (0.14 + 0.86 * (t / 0.24));
  return baseHw;
 };
 let body = "", sp = [];
 const vines = [{ ph: 0, tn: 2.3, w: 5.5 }, { ph: Math.PI, tn: 2.3, w: 5.5 }, { ph: Math.PI / 2, tn: 2.9, w: 3.8 }];
 vines.forEach((vn, k) => {
 let dd = "";
 for (let j = 0; j <= 64; j++) {
 const t = j / 64, ang = vn.ph + t * vn.tn * 2 * Math.PI;
 const curHw = shieldHalfW(t);
 const x = cx + (curHw + 3 * Math.sin(t * 28 + k)) * Math.sin(ang);
 const y = (H - pad + 2) - t * (H - 2 * pad - 10) + 2.2 * Math.cos(t * 20 + k);
 dd += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
 if (j > 5 && j % 7 === 0 && j < 62) sp.push([x, y, k]);
 }
 body += `<g class="vz" data-k="${k}"><path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${dd}" stroke="#050506" stroke-width="${vn.w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${dd}" stroke="url(#thS)" stroke-width="${vn.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${dd}" stroke="#71717a" stroke-width="${vn.w * .35}" fill="none" stroke-linecap="round" style="stroke-dasharray:.012 .012"/><path class="rl" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${dd}" stroke="#e11d48" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/></g>`;
 });
 let spk = "";
 sp.forEach(([x, y, k]) => {
 const ang = Math.atan2((y - cy) * .55, x - cx), len = 14 + Math.random() * 10, tx = x + Math.cos(ang) * len, ty = y + Math.sin(ang) * len, nx = Math.cos(ang + 1.57) * 2.4, ny = Math.sin(ang + 1.57) * 2.4;
 spk += `<g class="sk" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px"><polygon points="${(x + nx).toFixed(1)},${(y + ny).toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${(x - nx).toFixed(1)},${(y - ny).toFixed(1)}" fill="#18181b" stroke="#fb7185" stroke-width="1"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="2" fill="#fb7185"/></g>`;
 });
 s.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${body}<g class="sg">${spk}</g></svg>`;
 document.body.append(vg, s); snd("slice");
 if (vg.animate) vg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "forwards" });
 s.querySelectorAll(".vz").forEach(g => {
 const k = +g.dataset.k;
 g.querySelectorAll("path").forEach(p => {
 if (p.animate && !p.getAttribute("style")) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: .35, offset: .55 }, { strokeDashoffset: 0 }], { duration: 780, delay: k * 130, fill: "forwards", easing: "cubic-bezier(.4,.1,.2,1)" });
 else if (p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 780, delay: k * 130, fill: "forwards" });
 });
 });
 MatchCleanup.setTimeout(() => { snd("shield"); burst(i, "#e11d48"); }, 600);
 if (pl && pl.animate) pl.animate([{ transform: "translate(-50%, -50%) scale(1)" }, { transform: "translate(-50%, -50%) scale(.955)", offset: .45 }, { transform: "translate(-50%, -50%) scale(1.03)", offset: .75 }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 560, delay: 850, easing: "ease-in-out" });
 if (pl && pl.animate) pl.animate([{ filter: "drop-shadow(0 0 0px #e11d48)" }, { filter: "brightness(1.25) drop-shadow(0 0 18px #e11d48)" }, { filter: "drop-shadow(0 0 6px #e11d48)" }], { duration: 900, delay: 850, easing: "ease-out" });
 s.querySelectorAll(".sk").forEach((g, k) => g.animate && g.animate([{ transform: "scale(0)" }, { transform: "scale(1.3)", offset: .6 }, { transform: "scale(1)" }], { duration: 200, delay: 900 + k * 14, fill: "both", easing: "cubic-bezier(.2,.9,.3,1.2)" }));
 const sg = s.querySelector(".sg");
 if (sg && sg.animate) sg.animate([{ filter: "drop-shadow(0 0 2px #e11d48)" }, { filter: "drop-shadow(0 0 12px #fb7185)" }], { duration: 340, delay: 1000, iterations: 4, direction: "alternate" });
 s.querySelectorAll(".rl").forEach(p => p.animate && p.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 340, delay: 900, iterations: 4, direction: "alternate" }));
 await sl(1000);
 if (myGame !== gameId) return; shock(C.x, C.y, "#e11d48", 230); burst(i, "#14532d");
 await sl(500);
 if (myGame !== gameId) return;
 an(s, [{ opacity: 1 }, { opacity: 0 }], 420).then(() => s.remove());
 an(vg, [{ opacity: 1 }, { opacity: 0 }], 420).then(() => vg.remove());
}

function needlesFx(f, t) {
 const A = seatC(f), B = seatC(t), ang = Math.atan2(B.y - A.y, B.x - A.x);
 const pf = $("p" + f);
 if (pf) {
 const ta = pf.querySelector(".ta"), tv = pf.querySelector(".thorn-vine-sh");
 if (ta && ta.animate) ta.animate([{ filter: "brightness(1) drop-shadow(0 0 12px #e11d48)" }, { filter: "brightness(2.2) drop-shadow(0 0 26px #fb7185)" }, { filter: "brightness(1) drop-shadow(0 0 12px #e11d48)" }], { duration: 420 });
 if (tv && tv.animate) tv.animate([{ boxShadow: "inset 0 0 10px #881337cc" }, { boxShadow: "inset 0 0 26px #fb7185" }, { boxShadow: "inset 0 0 10px #881337cc" }], { duration: 420 });
 }
 snd("slice");
 for (let k = 0; k < 3; k++) {
 const n = document.createElement("div");
 n.style.cssText = `position:fixed;left:${A.x}px;top:${A.y + (k - 1) * 10}px;width:34px;height:4px;margin-left:-17px;border-radius:2px;background:linear-gradient(90deg,transparent,#fecaca,#991b1b);box-shadow:0 0 8px #e11d48;z-index:64;pointer-events:none`;
 document.body.appendChild(n);
 an(n, [{ transform: `translate(0,0) rotate(${ang}rad)`, opacity: 1 }, { transform: `translate(${B.x - A.x}px,${B.y - A.y}px) rotate(${ang}rad)`, opacity: 1 }], 300 + k * 60, { easing: "ease-in" }).then(() => n.remove());
 }
 MatchCleanup.setTimeout(() => { burst(t, "#991b1b"); shake($("p" + t)); }, 380);
 return sl(480);
}

async function burnFx(i) {
 const myGame = gameId;
 const pl = $("p" + i);
 pop(i, "ГОРІННЯ", "#f97316"); snd("forgeFlame");
 if (pl && pl.animate) await pl.animate([
 { transform: "translate(-50%, -50%) scale(1)" },
 { transform: "translate(-50%, -50%) scale(.93)", offset: .5 },
 { transform: "translate(-50%, -50%) scale(1.06)", offset: .75 },
 { transform: "translate(-50%, -50%) scale(1)" }
 ], { duration: 520 }).finished.catch(() => {});
 if (myGame !== gameId) return;
 const C = seatC(i);
 shock(C.x, C.y, "#ea580c", 200); sparkBurst(C.x, C.y, ["#ea580c", "#fde047", "#7f1d1d"], 26, 100); starburst(C.x, C.y, "#f97316", 110);
 shake(pl);
}

function ashFx(i, name) {
 const C = seatC(i), q = document.createElement("div");
 q.style.cssText = `position:fixed;left:${C.x - 22}px;top:${C.y - 30}px;width:44px;height:60px;border-radius:6px;background:linear-gradient(135deg,#065f46,#022c22);border:2px solid #fbbf24;z-index:63;pointer-events:none`;
 document.body.appendChild(q);
 an(q, [{ transform: "translateY(0) rotate(0) scale(1)", opacity: 1 }, { transform: "translateY(-70px) rotate(540deg) scale(1.2)", opacity: 1, offset: .6 }, { transform: "translateY(-30px) rotate(720deg) scale(.4)", opacity: 0 }], 900).then(() => q.remove());
 MatchCleanup.setTimeout(() => { sparkBurst(C.x, C.y - 60, ["#9ca3af", "#6b7280", "#374151"], 18, 60); snd("shatter"); }, 600);
 pop(i, "СКИДАННЯ: " + name, "#34d399");
}

// Іскри горіння інтегровані у throttled auraTick() (без вічного фонового setInterval)

 async function tickFx(order = DCARD_SYNC.seats(P)) {
 const myGame = gameId;
 let unlocked = false, statusChanged = false;
 P.forEach(p => { if (p.noHeal > 0) { p.nhAge = (p.nhAge || 0) + 1; if (p.nhAge > 2) { p.noHeal = 0; p.nhAge = 0; statusChanged = true; } } });
 P.forEach(p => { if (p.disorient > 0) { p.dsAge = (p.dsAge || 0) + 1; if (p.dsAge > 1) { p.disorient = 0; p.dsAge = 0; statusChanged = true; } } });
 P.forEach(p => { if (p.boreasCut > 0) { p.boreasCut = 0; statusChanged = true; } });
 P.forEach(p => { (p.hand || []).forEach(c => { if (c.pz > 0) { c.pz--; if (!c.pz) unlocked = true; } }); });

 // Лісовий мох (й): «Лісовий спокій» — якщо ворог не завдав шкоди по HP за коло, відновлює +11 HP
 const mossReady = P.map(p => !!(p.alive && p.forestMossPending > 0 && (p.curRoundDmgTaken || 0) === 0));
 P.forEach(p => { if (p.forestMossPending > 0) { p.forestMossPending = 0; statusChanged = true; } });
 const hadEffects = P.some(p => p.alive && p.fx.length) || mossReady.some(Boolean);
 if (hadEffects) {
 $("banner").innerHTML = "Коло завершено — діють ефекти";
 const ev = [];
 for (const i of order) {
 const p = P[i];
 if (!p.alive) continue;
 if (mossReady[i]) {
  let mHl = healAmt(11);
  if (typeof hasRelic === "function" && hasRelic(i, "cup_asclepius")) mHl = Math.round(mHl * 1.2);
  if (p.eternalYouthBonus > 0) mHl = Math.ceil(mHl * 1.25);
  if (p.revHeal > 0) {
   p.revHeal = 0;
   await reverseHealImpact(i, mHl); if (myGame !== gameId) return;
   ev.push(`${p.name}: Прокляття Ереба обертає Лісовий спокій на −${mHl} HP!`);
  } else if (p.noHeal > 0) {
   p.noHeal = 0; p.nhAge = 0;
   pop(i, "ЗЦІЛЕННЯ СПАЛЕНО!", "#5eead4"); burst(i, "#2dd4bf"); snd("shatter");
   ev.push(`${p.name}: кайдани спалюють +${mHl} HP Лісового спокою!`);
  } else {
   p.hp = Math.min(p.maxHp || 100, p.hp + mHl);
   if (typeof recordHeal === "function") recordHeal(i, mHl, false);
   const C = seatC(i);
   ring(C.x, C.y, "#2dd4bf", 130);
   sparkBurst(C.x, C.y, ["#2dd4bf", "#a7f3d0", "#4ade80"], 18, 85);
   pop(i, `+${mHl} HP (ЛІСОВИЙ МОХ)`, "#2dd4bf"); snd("heal");
   ev.push(`${p.name}: «Лісовий спокій» спрацьовує без отриманої шкоди — +${mHl} HP!`);
  }
  upd(); await sl(480); if (myGame !== gameId) return;
 }
 if (!p.fx.length) continue;
 let dm = 0, hl = 0, bn = 0, bldDmg = 0, scDmg = 0, hestiaBlocked = false, burnBlocked = false;
 const hasActiveBurn = p.fx.some(f => f.t === "b");
 p.fx.forEach(f => {
  if (f.wait > 0) { f.wait--; return; }
  if (f.t === "sc") { scDmg += f.v; }
  else if (f.t === "bld") { bldDmg += f.v; }
  else if (f.t === "b") {
   if (p.burnImmune > 0) { burnBlocked = true; }
   else { dm += f.v; bn = 1; }
  }
  else if (f.t === "p") { dm += f.v; }
  else if (f.t === "g") {
   if (f.hestia && hasActiveBurn) { hestiaBlocked = true; }
   else { hl += f.v; }
  }
  f.left--;
 });
 p.fx = p.fx.filter(f => f.left > 0);
 if (hestiaBlocked) {
  pop(i, "ВОГНИЩЕ ЗГАСЛО (ГОРІННЯ)", "#fb923c");
  ev.push(`${p.name}: Іскра Гестії не лікує під час «Горіння»`);
 }
 if (burnBlocked) {
  pop(i, "ІМУНІТЕТ ДО ГОРІННЯ!", "#fb923c");
  burst(i, "#fb923c"); snd("shield");
  ev.push(`${p.name}: Кров Саламандри блокує шкоду «Горіння»!`);
 }
 if (hl && p.alive) {
 if (p.revHeal > 0) {
 p.revHeal = 0;
 await reverseHealImpact(i, hl); if (myGame !== gameId) return;
 ev.push(`${p.name}: Прокляття Ереба обертає регенерацію на −${hl} HP!`);
 } else if (p.noHeal > 0) {
 p.noHeal = 0; p.nhAge = 0;
 pop(i, "ЗЦІЛЕННЯ СПАЛЕНО!", "#5eead4");
 burst(i, "#2dd4bf"); snd("shatter");
 ev.push(`${p.name}: кайдани спалюють +${hl} HP відновлення!`);
 } else {
 const finalHl = (typeof hasRelic === "function" && hasRelic(i, "cup_asclepius")) ? Math.round(hl * 1.2) : hl;
 p.hp = Math.min(p.maxHp || 100, p.hp + finalHl);
 if (typeof recordHeal === "function") recordHeal(i, finalHl, false);
 pop(i, "+" + finalHl, "#4ade80"); burst(i, "#4ade80"); snd("heal");
 ev.push(`${p.name} +${finalHl}`);
 }
 upd(); await sl(550); if (myGame !== gameId) return;
 }
 if (dm && p.alive) {
 p.hp -= dm;
 if (bn) { await burnFx(i); if (myGame !== gameId) return; } else { pop(i, "ОТРУТА", "#8bd35a"); burst(i, "#8bd35a"); burst(i, "#4d7c0f"); snd("poison"); } hit(i, dm);
 ev.push(`${p.name} −${dm} (${bn ? "горіння/отрута" : "отрута"})`);
 if (p.hp <= 0 && (typeof resolveDeathOrSave === "function" ? resolveDeathOrSave(i, ev) : (p.hp = 0, p.alive = false, true))) { pop(i, "ВИБУВ", "#ef4444"); }
 upd(); await sl(650); if (myGame !== gameId) return;
 }
 if (bldDmg && p.alive) {
 p.hp -= bldDmg;
 pop(i, `КРОВОТЕЧА −${bldDmg}`, "#e11d48"); burst(i, "#e11d48"); hit(i, bldDmg);
 ev.push(`${p.name} −${bldDmg} (кровотеча)`);
 if (p.hp <= 0 && (typeof resolveDeathOrSave === "function" ? resolveDeathOrSave(i, ev) : (p.hp = 0, p.alive = false, true))) { pop(i, "ВИБУВ", "#ef4444"); }
 upd(); await sl(550); if (myGame !== gameId) return;
 }
 if (scDmg && p.alive) {
 p.hp -= scDmg;
 if (typeof sacrificialTickFx === "function") await sacrificialTickFx(i, scDmg); if (myGame !== gameId) return;
 hit(i, scDmg);
 ev.push(`${p.name} −${scDmg} (Жертовний Кубок)`);
 if (p.hp <= 0 && (typeof resolveDeathOrSave === "function" ? resolveDeathOrSave(i, ev) : (p.hp = 0, p.alive = false, true))) { pop(i, "ВИБУВ", "#ef4444"); }
 upd(); await sl(600); if (myGame !== gameId) return;
 }
 }
 ev.forEach(pushLog);
 await sl(500); if (myGame !== gameId) return;
 }
 P.forEach(p => { if (p.burnImmune > 0) { p.burnImmune--; statusChanged = true; } });
 P.forEach(p => { if (p.stoneSkinRounds > 0) { p.stoneSkinRounds--; statusChanged = true; } });
 if (statusChanged) upd();
 if (unlocked && P[0]) renderHand();
}

async function twinBladeFx(act, def, dmg) {
 const myGame = typeof gameId !== "undefined" ? gameId : 0;
 if (!P[act] || !P[def] || !P[def].alive || !(dmg > 0)) return 0;
 const h1 = Math.ceil(dmg / 2), h2 = dmg - h1;
 const hits = [h1, h2].filter(v => v > 0);
 let totalDealt = 0;
 for (const hv of hits) {
  if ((typeof gameId !== "undefined" && myGame !== gameId) || !P[act] || !P[def] || !P[def].alive) break;
  strikeArrow(act, def, "#e2e8f0");
  await orb(act, def, "#e2e8f0");
  if (myGame !== gameId) return;
  if ((typeof gameId !== "undefined" && myGame !== gameId) || !P[act] || !P[def] || !P[def].alive) break;
  P[def].hp -= hv;
  totalDealt += hv;
  hit(def, hv);
  if (typeof upd === "function") upd();
  await sl(140);
  if (myGame !== gameId) return;
 }
 if (totalDealt > 0 && P[act]) {
  const sIdx = P[act].globalTourIdx ?? P[act].tourIdx ?? act;
  if (typeof STAT !== "undefined" && STAT[sIdx]) {
   STAT[sIdx].dmg += totalDealt;
   STAT[sIdx].big = Math.max(STAT[sIdx].big, totalDealt);
  }
  if (act === 0 && typeof PROFILE !== "undefined" && totalDealt > (PROFILE.bestHit || 0)) {
   PROFILE.bestHit = totalDealt;
   if (typeof saveProfile === "function") saveProfile();
  }
 }
 return totalDealt;
}
async function sisyphusFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), dx = D.x - A.x, dy = D.y - A.y;
 const rk = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#74615b" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-37 -8L-13 -37 19 -32 38 -4 24 27 -7 37 -34 18ZM-37 -8L-11 5 14 -13 19 -32M-11 5L-7 37M14 -13L24 27M-13 -37L-8 -21 -15 -12"/></svg>', 68, A.x, A.y);
 rk.style.zIndex = 72;
 snd("throw");
 await an(rk, [
 { transform: "translate(0,0) scale(0.75) rotate(0deg)", opacity: 0.9 },
 { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 75}px) scale(1.25) rotate(180deg)`, opacity: 1, offset: 0.55 },
 { transform: `translate(${dx}px,${dy}px) scale(1.1) rotate(360deg)`, opacity: 1 }
 ], 380, { easing: "cubic-bezier(.35,.05,.75,.95)" });
 if (myGame !== gameId) return;
 rk.remove();
 onHit();
 snd("thud");
 shake($("p" + def));
 [95, 135, 175].forEach((sz, idx) => {
 MatchCleanup.setTimeout(() => ring(D.x, D.y, "#94a3b8", sz), idx * 55);
 });
 sparkBurst(D.x, D.y, ["#cbd5e1", "#94a3b8", "#64748b"], 16, 85);
 await sl(220);
}

async function scorpionFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), dx = D.x - A.x, dy = D.y - A.y;
 const st = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#e4bd45" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-42 9Q-28 -39 3 -22L37 22Q11 10 -2 -7Q-18 -18 -42 9ZM27 14Q14 33 27 34Q39 32 27 14"/></svg>', 76, A.x, A.y);
 st.style.zIndex = 72;
 st.style.filter = "drop-shadow(0 0 12px #4ade80)";
 snd("slice");
 await an(st, [
 { transform: "translate(0,0) scale(0.7)", opacity: 0.8 },
 { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) scale(1.3)`, opacity: 1, offset: 0.65 },
 { transform: `translate(${dx}px,${dy}px) scale(1.15)`, opacity: 0 }
 ], 360, { easing: "cubic-bezier(.15,.9,.3,1)" });
 if (myGame !== gameId) return;
 st.remove();
 onHit();
 const pd = $("p" + def);
 if (pd && pd.animate) {
 pd.animate([
 { filter: "drop-shadow(0 0 0px #4ade80)" },
 { filter: "brightness(1.2) drop-shadow(0 0 16px #4ade80)" },
 { filter: "drop-shadow(0 0 0px #4ade80)" }
 ], { duration: 420 });
 }
 ring(D.x, D.y, "#4ade80", 130);
 sparkBurst(D.x, D.y, ["#4ade80", "#a3e635", "#38bdf8"], 18, 95);
 await sl(340);
}

async function asclepiusFx(act, boosted, onHeal) {
 const myGame = gameId;
 const C = seatC(act), pl = $("p" + act);
 const fl = fxBox(SVG_IC.F, 76, C.x, C.y - 34);
 fl.style.zIndex = 73;
 fl.style.filter = boosted ? "drop-shadow(0 0 16px #fde047)" : "drop-shadow(0 0 12px #4ade80)";
 snd("bloom");
 await an(fl, [
 { transform: "rotate(0deg) scale(0.8)", opacity: 0 },
 { transform: "rotate(-35deg) scale(1.15)", opacity: 1, offset: 0.4 },
 { transform: "rotate(-50deg) scale(1.1)", opacity: 0 }
 ], 450, { easing: "ease-out" });
 if (myGame !== gameId) return;
 fl.remove();
 onHeal();
 const cols = boosted ? ["#fde047", "#fbbf24", "#86efac", "#ffffff"] : ["#86efac", "#4ade80", "#bbf7d0"];
 sparkBurst(C.x, C.y, cols, boosted ? 24 : 16, 95);
 ring(C.x, C.y, boosted ? "#fde047" : "#4ade80", boosted ? 150 : 120);
 if (pl && pl.animate && boosted) {
 pl.animate([
 { filter: "brightness(1)" },
 { filter: "brightness(1.55) drop-shadow(0 0 20px #fde047)" },
 { filter: "brightness(1)" }
 ], { duration: 420 });
 }
 await sl(350);
}

async function turtleFx(act, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const dome = fxBox(turtleShellAuraSvg("fx" + act), 126, C.x, C.y + 8);
 dome.style.zIndex = 74;
 dome.style.filter = "drop-shadow(0 0 22px #38bdf8) drop-shadow(0 0 38px #0284c7)";
 snd("shield");
 await an(dome, [
 { transform: "scale(0.25) rotate(-25deg)", opacity: 0 },
 { transform: "scale(1.16) rotate(6deg)", opacity: 1, offset: 0.55 },
 { transform: "scale(0.98) rotate(0deg)", opacity: 0.9 }
 ], 440, { easing: "cubic-bezier(.2,1.35,.4,1)" });
 if (myGame !== gameId) return;
 dome.remove();
 onHeal();
 shock(C.x, C.y, "#38bdf8", 170);
 ring(C.x, C.y, "#7dd3fc", 145);
 sparkBurst(C.x, C.y, ["#38bdf8", "#7dd3fc", "#e0f2fe", "#0284c7"], 22, 105);
 await sl(180);
}

async function furyWhipFx(act, def, boosted, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), dx = D.x - A.x, dy = D.y - A.y;
 const whipHtml = `<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="${boosted ? "#ef4444" : "#c084fc"}" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-47 31C-4 -45 43 -39 19 -12S-4 34 46 -15Q-6 48 5 10T-47 31"/></svg>`;
 const wh = fxBox(whipHtml, 88, A.x, A.y);
 wh.style.zIndex = 73;
 wh.style.filter = boosted ? "drop-shadow(0 0 16px #ef4444)" : "drop-shadow(0 0 12px #c084fc)";
 snd("slice");
 await an(wh, [
 { transform: "translate(0,0) rotate(-40deg) scale(0.8)", opacity: 0.8 },
 { transform: `translate(${dx * 0.6}px,${dy * 0.6 - 35}px) rotate(45deg) scale(1.3)`, opacity: 1, offset: 0.5 },
 { transform: `translate(${dx}px,${dy}px) rotate(110deg) scale(1.15)`, opacity: 0 }
 ], 380, { easing: "cubic-bezier(.2,.85,.3,1)" });
 if (myGame !== gameId) return;
 wh.remove();
 onHit();
 snd("stun");
 shake($("p" + def));
 if (boosted) pop(act, "+7 ЛЮТЬ!", "#fde047");
 shock(D.x, D.y, boosted ? "#ef4444" : "#c084fc", boosted ? 165 : 135);
 sparkBurst(D.x, D.y, boosted ? ["#ef4444", "#fde047", "#fca5a5"] : ["#c084fc", "#fde047", "#e9d5ff"], 20, 110);
 await sl(320);
}

async function heliosChariotFx(act, def, onHit) {
 const myGame=gameId;
 const D=seatC(def);
 snd("whoosh");
 await DCARD_RITES.cast(act,def,{t:"G",r:3});
 if (myGame!==gameId) return;
 onHit();
 if (_isReducedMotion() || SETTINGS.vfxLevel==="minimal") return;
 shake($("p" + def));
 shock(D.x, D.y, "#f97316", 180);
 starburst(D.x, D.y, "#fde047", 130);
 sparkBurst(D.x, D.y, ["#f97316", "#fde047", "#ef4444"], 24, 125);
 await sl(440);
 if (myGame!==gameId) return;
}

async function achillesSpearFx(act, def, isCrit, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI + 45;
 const spHtml = isCrit
 ? SVG_IC.L.replace(/#b45309|#fbbf24/g, "#ffffff")
 : SVG_IC.L;
 const sp = fxBox(spHtml, isCrit ? 96 : 82, A.x, A.y);
 sp.style.zIndex = 73;
 sp.style.filter = isCrit ? "drop-shadow(0 0 20px #ffffff)" : "drop-shadow(0 0 12px #fbbf24)";
 const stop = trail(sp, isCrit ? "#ffffff" : "#fbbf24");
 snd("slice");
 await an(sp, [
 { transform: `translate(0,0) rotate(${ang}deg) scale(0.8)`, opacity: 0.9 },
 { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(${isCrit ? 1.3 : 1.1})`, opacity: 1 }
 ], 280, { easing: "cubic-bezier(.15,.85,.25,1)" });
 if (myGame !== gameId) return;
 stop(); sp.remove();
 onHit();
 shake($("p" + def));
 if (isCrit) {
 snd("clang");
 pop(def, "КРИТ!", "#ffffff");
 shock(D.x, D.y, "#ffffff", 200);
 sparkBurst(D.x, D.y, ["#ffffff", "#fde047", "#ef4444"], 28, 140);
 ["stage", "topbar", "banner", "hand"].map($).filter(Boolean).forEach(el => {
 if (!el.animate) return;
 el.animate([
 { translate: "0 0" }, { translate: "-7px 4px" }, { translate: "7px -4px" },
 { translate: "-5px -3px" }, { translate: "4px 3px" }, { translate: "0 0" }
 ], { duration: 300, easing: "ease-out" });
 });
 await sl(600);
 if (myGame !== gameId) return;
 } else {
 shock(D.x, D.y, "#fbbf24", 145);
 sparkBurst(D.x, D.y, ["#fbbf24", "#fde047", "#ef4444"], 16, 100);
 await sl(320);
 if (myGame !== gameId) return;
 }
}

async function erebusCurseFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def), dx = D.x - A.x, dy = D.y - A.y;
 const wv = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#9d50ff" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-46 -34Q3 -8 31 -28L16 -7 46 2Q8 8 3 36L-9 14 -42 21 -14 -1Z"/></svg>', 84, A.x, A.y);
 wv.style.zIndex = 73;
 wv.style.filter = "drop-shadow(0 0 18px #9333ea)";
 snd("poison");
 await an(wv, [
 { transform: "translate(0,0) scale(0.6) rotate(0deg)", opacity: 0.8 },
 { transform: `translate(${dx}px,${dy}px) scale(1.35) rotate(-270deg)`, opacity: 1 }
 ], 420, { easing: "ease-in-out" });
 if (myGame !== gameId) return;
 wv.remove();
 onHit();
 shock(D.x, D.y, "#9333ea", 165);
 sparkBurst(D.x, D.y, ["#9333ea", "#f43f5e", "#18181b"], 22, 105);
 pop(def, "ПРОКЛЯТТЯ ЕРЕБА!", "#c084fc");
 await sl(380);
}

async function hebeCupFx(act, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const cup = fxBox(SVG_IC.B, 82, C.x, C.y - 36);
 cup.style.zIndex = 73;
 cup.style.filter = "drop-shadow(0 0 16px #fde047)";
 snd("bell");
 await an(cup, [
 { transform: "rotate(0deg) scale(0.75)", opacity: 0 },
 { transform: "rotate(32deg) scale(1.2)", opacity: 1, offset: 0.45 },
 { transform: "rotate(45deg) scale(1.1)", opacity: 0 }
 ], 450, { easing: "ease-out" });
 if (myGame !== gameId) return;
 cup.remove();
 onHeal();
 ring(C.x, C.y, "#fde047", 145);
 sparkBurst(C.x, C.y, ["#fde047", "#4ade80", "#ffffff"], 22, 95);
 await sl(350);
}

async function titanBloodFx(act, boostedCardIdx, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const dr = fxBox(SVG_IC.K, 80, C.x, C.y);
 dr.style.zIndex = 73;
 dr.style.filter = "drop-shadow(0 0 16px #ef4444)";
 snd("bloom");
 await an(dr, [
 { transform: "scale(0.6)", opacity: 0 },
 { transform: "scale(1.25)", opacity: 1, offset: 0.5 },
 { transform: "scale(1.45)", opacity: 0 }
 ], 360, { easing: "ease-out" });
 if (myGame !== gameId) return;
 dr.remove();
 onHeal();
 sparkBurst(C.x, C.y, ["#ef4444", "#fde047", "#4ade80"], 20, 95);
 if (act === 0 && boostedCardIdx >= 0) {
 renderHand();
 const cardDom = $("hand") && $("hand").children[boostedCardIdx];
 if (cardDom) {
 const r = cardDom.getBoundingClientRect();
 const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
 for (let m = 0; m < 6; m++) {
 const p = document.createElement("div");
 p.style.cssText = `position:fixed;left:${C.x}px;top:${C.y}px;width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #fde047;z-index:76;pointer-events:none`;
 document.body.appendChild(p);
 an(p, [
 { transform: "translate(0,0) scale(1)", opacity: 1 },
 { transform: `translate(${tx - C.x + (Math.random() - 0.5) * 18}px,${ty - C.y}px) scale(0.6)`, opacity: 0 }
 ], 380, { delay: m * 30, easing: "ease-in" }).then(() => p.remove());
 }
 if (cardDom.animate) {
 cardDom.animate([
 { filter: "brightness(1)", boxShadow: "0 0 0px #fbbf24" },
 { filter: "brightness(1.7)", boxShadow: "0 0 24px #fbbf24" },
 { filter: "brightness(1)", boxShadow: "0 0 0px #fbbf24" }
 ], { duration: 550 });
 }
 }
 }
 pop(act, "+8 АТАКА!", "#fde047");
 await sl(440);
}

async function nemesisScalesFx(act, def, targetHp) {
 const myGame = gameId;
 snd("cardMotif", { card: { t: "N", r: 4 } });
 const A = seatC(act), D = seatC(def);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const sc = fxBox(iconFor({ t: "N", r: 4 }), 110, innerWidth / 2, innerHeight / 2);
 sc.style.zIndex = 75;
 sc.style.filter = "drop-shadow(0 0 22px #fbbf24)";
 snd("swap");

 const lineSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 lineSvg.setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
 lineSvg.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:74;pointer-events:none";
 lineSvg.innerHTML = `<defs><linearGradient id="nem_link_g" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="url(#nem_link_g)" stroke-width="5" stroke-linecap="round" style="filter:drop-shadow(0 0 12px #fde047)"/>`;
 getVfxLayer().appendChild(lineSvg);
 MatchCleanup.trackVfx(lineSvg);
 MatchCleanup.trackVfx(sc);

 if (!reduce && sc.animate) {
 sc.animate([
 { transform: "scale(0.5) rotate(-14deg)", opacity: 0 },
 { transform: "scale(1.15) rotate(10deg)", opacity: 1, offset: 0.35 },
 { transform: "scale(1.05) rotate(-5deg)", opacity: 1, offset: 0.65 },
 { transform: "scale(1) rotate(0deg)", opacity: 1 }
 ], { duration: 400, easing: "ease-out" });
 }

 const startA = P[act].hp, startD = P[def].hp;
 if (!reduce) {
 const t0 = performance.now(), dur = 800;
 await new Promise(res => {
  const step = now => {
   const u = Math.min(1, (now - t0) / dur);
   const ease = 1 - Math.pow(1 - u, 3);
   if (myGame !== gameId || !P[act] || !P[def]) { res(); return false; }
   P[act].hp = Math.round(startA + (targetHp - startA) * ease);
   P[def].hp = Math.round(startD + (targetHp - startD) * ease);
   upd();
   if (u >= 1) { res(); return false; }
   return true;
  };
  if (window.FrameLimiter) FrameLimiter.animate(step);
  else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
 });
 if (myGame !== gameId) return;
 }
 if (myGame !== gameId) {
  sc.remove();
  lineSvg.remove();
  return;
 }
 P[act].hp = targetHp;
 P[def].hp = targetHp;
 upd();

 shock(A.x, A.y, "#fbbf24", 150);
 shock(D.x, D.y, "#38bdf8", 150);
 pop(act, `РІВНОВАГА ${targetHp} HP`, "#fde047");
 pop(def, `РІВНОВАГА ${targetHp} HP`, "#bae6fd");
 await sl(200);
 if (myGame !== gameId) return;
 MatchCleanup.untrackVfx(sc);
 MatchCleanup.untrackVfx(lineSvg);
 sc.remove();
 lineSvg.remove();
}

async function reverseHealImpact(i, dmg) {
 const myGame = gameId;
 P[i].hp = Math.max(0, P[i].hp - dmg);
 hit(i, dmg);
 const el = $("p" + i);
 if (el) {
 const s = document.createElement("span");
 s.className = "pop";
 s.style.color = "#f43f5e";
 s.textContent = "−";
 el.appendChild(s);
 await sl(140);
 if (myGame !== gameId) return;
 s.textContent = "−" + dmg;
 if (s.animate) {
 s.animate([
 { transform: "translate(-50%,-10px) scale(1.35)", opacity: 1 },
 { transform: "translate(-50%,-52px) scale(1)", opacity: 0 }
 ], { duration: 850 }).finished.then(() => s.remove(), () => s.remove());
 } else {
 MatchCleanup.setTimeout(() => s.remove(), 800);
 }
 }
 if (P[i].hp <= 0 && (typeof resolveDeathOrSave === "function" ? resolveDeathOrSave(i) : (P[i].hp = 0, P[i].alive = false, true))) { pop(i, "ВИБУВ", "#ef4444"); }
 upd();
}

async function chaosBladeFx(act, def, finalDmg, onHit) {
 const myGame = gameId;
 const slot = T[act] && T[act].e;
 const D = seatC(def);
 const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const isWeak = finalDmg <= 10, isCrit = finalDmg >= 30;
 const vEl = slot ? slot.querySelector(".sn-value, .v") : null;
 const svgEl = slot ? slot.querySelector(".chaos-svg") : null;

 if (svgEl) {
 svgEl.style.animation = "none";
 if (!reduce && svgEl.animate) {
 svgEl.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }], { duration: 120, fill: "forwards", easing: "ease-out" });
 } else {
 svgEl.style.transform = "scale(1.1)";
 }
 }

 if (!reduce && vEl) {
 snd("swap");
 // Відлік не залежить від наявності кадрів у фоновій вкладці.
 for (let i = 0; i < 10; i++) {
   vEl.textContent = "−" + (5 + (i * 13 + 7) % 31);
   await sl(80);
   if (myGame !== gameId) return;
 }
 }

 if (vEl) {
 vEl.textContent = "−" + finalDmg;
 vEl.style.color = isCrit ? "#fde047" : isWeak ? "#94a3b8" : "#e9d5ff";
 if (!reduce && vEl.animate) {
 vEl.animate([
 { transform: "scale(1.45)" },
 { transform: "scale(0.9)" },
 { transform: "scale(1.08)" },
 { transform: "scale(1)" }
 ], { duration: 220, easing: "ease-out" });
 }
 }

 const orbCol = isCrit ? "#fbbf24" : isWeak ? "#94a3b8" : "#9461c9";
 strikeArrow(act, def, orbCol);
 if (!reduce) await orb(act, def, orbCol);
 if (myGame !== gameId) return;
 onHit();

 if (isWeak) {
 snd("stun");
 if (slot && !reduce) shake(slot);
 shock(D.x, D.y, "#94a3b8", 110);
 pop(def, "Промах...", "#94a3b8");
 if (!reduce && $("fl").animate) {
 $("fl").animate([
 { opacity: 0.35, boxShadow: "inset 0 0 90px 25px #64748b" },
 { opacity: 0, boxShadow: "inset 0 0 90px 25px #64748b" }
 ], { duration: 350 });
 }
 } else if (isCrit) {
 snd("shatter");
 shock(D.x, D.y, "#fbbf24", 210);
 starburst(D.x, D.y, "#fde047", 150);
 sparkBurst(D.x, D.y, ["#fde047", "#fbbf24", "#e9d5ff", "#9461c9"], 28, 135);
 pop(def, "КРИТ!", "#fde047");
 if (!reduce && $("fl").animate) {
 $("fl").animate([
 { opacity: 0.75, boxShadow: "inset 0 0 90px 28px #fbbf24" },
 { opacity: 0, boxShadow: "inset 0 0 90px 28px #fbbf24" }
 ], { duration: 450 });
 }
 if (!reduce) {
 ["stage", "topbar", "banner", "hand"].map($).filter(Boolean).forEach(el => {
 if (!el.animate) return;
 el.animate([
 { translate: "0 0" },
 { translate: "-7px 4px" },
 { translate: "7px -4px" },
 { translate: "-5px -3px" },
 { translate: "4px 3px" },
 { translate: "0 0" }
 ], { duration: 300, easing: "ease-out" });
 });
 }
 } else {
 shock(D.x, D.y, "#9461c9", 150);
 sparkBurst(D.x, D.y, ["#e9d5ff", "#9461c9", "#2e1065"], 18, 105);
 if (!reduce && $("fl").animate) {
 $("fl").animate([
 { opacity: 0.45, boxShadow: "inset 0 0 90px 25px #9461c9" },
 { opacity: 0, boxShadow: "inset 0 0 90px 25px #9461c9" }
 ], { duration: 400 });
 }
 }

 if (slot && slot.isConnected) {
 const r = slot.getBoundingClientRect();
 slot.style.opacity = "0";
 if (!reduce) {
 const clips = [
 "polygon(0 0, 100% 0, 48% 46%, 0 38%)",
 "polygon(100% 0, 100% 100%, 48% 46%)",
 "polygon(0 38%, 48% 46%, 100% 100%, 0 100%)"
 ];
 const dirs = [
 { x: -42, y: -38, rot: -26 },
 { x: 48, y: -18, rot: 28 },
 { x: -16, y: 46, rot: -18 }
 ];
 clips.forEach((clip, idx) => {
 const sh = slot.cloneNode(true);
 sh.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;opacity:1;pointer-events:none;z-index:75;clip-path:${clip}`;
 document.body.appendChild(sh);
 an(sh, [
 { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
 { transform: `translate(${dirs[idx].x}px,${dirs[idx].y}px) rotate(${dirs[idx].rot}deg) scale(0.75)`, opacity: 0 }
 ], 420, { easing: "ease-out" }).then(() => sh.remove());
 });
 snd("shatter");
 await sl(380);
 if (myGame !== gameId) return;
 }
 }
}

async function tridentVortexFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
 const tr = fxBox(ART.d[2], 96, A.x, A.y);
 tr.style.zIndex = 74;
 tr.style.filter = "drop-shadow(0 0 18px #38bdf8) drop-shadow(0 0 28px #fbbf24)";
 const stop = trail(tr, "#38bdf8");
 snd("throw");
 await an(tr, [
 { transform: `translate(0,0) rotate(${ang}deg) scale(0.7)`, opacity: 0.85 },
 { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 24}px) rotate(${ang}deg) scale(1.22)`, opacity: 1, offset: 0.55 },
 { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.3)`, opacity: 1 }
 ], 330, { easing: "cubic-bezier(.2,.85,.3,1)" });
 if (myGame !== gameId) return;
 stop();
 onHit();
 snd("heal"); snd("hit", 25);
 shake($("p" + def));

 const vx = document.createElement("div");
 vx.style.cssText = `position:fixed;left:${D.x - 95}px;top:${D.y - 95}px;width:190px;height:190px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 16px #38bdf8)`;
 vx.innerHTML = `<svg viewBox="0 0 190 190" width="190" height="190" style="overflow:visible">
 <circle cx="95" cy="95" r="76" fill="none" stroke="#38bdf8" stroke-width="5" stroke-dasharray="48 24 18 24" opacity="0.85"/>
 <circle cx="95" cy="95" r="56" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="34 20" opacity="0.9"/>
 <circle cx="95" cy="95" r="36" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-dasharray="22 14"/>
 </svg>`;
 document.body.appendChild(vx);
 shock(D.x, D.y, "#38bdf8", 185);
 ring(D.x, D.y, "#7dd3fc", 145);
 sparkBurst(D.x, D.y, ["#e0f2fe", "#38bdf8", "#fde047", "#0284c7"], 26, 130);

 await Promise.all([
 an(vx, [
 { transform: "scale(0.35) rotate(0deg)", opacity: 0 },
 { transform: "scale(1.05) rotate(220deg)", opacity: 1, offset: 0.45 },
 { transform: "scale(1.35) rotate(420deg)", opacity: 0 }
 ], 540, { easing: "ease-out" }),
 an(tr, [
 { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.3)`, opacity: 1 },
 { transform: `translate(${dx}px,${dy + 10}px) rotate(${ang}deg) scale(1.45)`, opacity: 0 }
 ], 420, { easing: "ease-out" })
 ]);
 if (myGame !== gameId) return;
 vx.remove();
 tr.remove();
}

async function titanSwordFx(act, def, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 const vg = document.createElement("div");
 vg.style.cssText = `position:fixed;inset:0;z-index:70;pointer-events:none;opacity:0;background:radial-gradient(circle at ${D.x}px ${D.y}px, rgba(250,204,21,0.22) 0, rgba(15,23,42,0.55) 45%, rgba(3,4,10,0.85) 85%)`;
 const sw = document.createElement("div");
 sw.style.cssText = `position:fixed;left:${D.x - 65}px;top:${D.y - 230}px;width:130px;height:280px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 22px #fbbf24) drop-shadow(0 0 42px #f59e0b)`;
 sw.innerHTML = `<svg viewBox="0 0 100 220" width="130" height="280" style="overflow:visible">
 <defs>
 <linearGradient id="tsBlade" x1="0" y1="0" x2="1" y2="0">
 <stop offset="0%" stop-color="#fef08a"/>
 <stop offset="50%" stop-color="#ffffff"/>
 <stop offset="100%" stop-color="#f59e0b"/>
 </linearGradient>
 </defs>
 <circle cx="50" cy="14" r="8" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/>
 <rect x="44" y="20" width="12" height="32" rx="3" fill="#78350f" stroke="#fbbf24" stroke-width="1.5"/>
 <path d="M22 52 L50 60 L78 52 L82 64 L50 68 L18 64 Z" fill="#fbbf24" stroke="#fffbeb" stroke-width="1.8"/>
 <circle cx="50" cy="60" r="5" fill="#ef4444" stroke="#fde047" stroke-width="1.2"/>
 <polygon points="36,66 64,66 59,185 50,214 41,185" fill="url(#tsBlade)" stroke="#fef08a" stroke-width="2" stroke-linejoin="round"/>
 <line x1="50" y1="72" x2="50" y2="196" stroke="#d97706" stroke-width="2.5"/>
 </svg>`;
 document.body.append(vg, sw);
 snd("whoosh");
 an(vg, [{ opacity: 0 }, { opacity: 1 }], 220);

 await an(sw, [
 { transform: "translateY(-75vh) scale(0.75)", opacity: 0 },
 { transform: "translateY(0px) scale(1.12)", opacity: 1, offset: 0.78 },
 { transform: "translateY(14px) scale(1.05)", opacity: 1 }
 ], 340, { easing: "cubic-bezier(.75,0,1,1)" });
 if (myGame !== gameId) return;

 onHit();
 snd("shatter");
 crackTable();
 shake($("p" + def));
 shock(D.x, D.y, "#fde047", 230);
 ring(D.x, D.y, "#fbbf24", 180);
 starburst(D.x, D.y, "#fde047", 175);
 sparkBurst(D.x, D.y, ["#ffffff", "#fde047", "#fbbf24", "#f97316"], 36, 155);
 if ($("fl").animate) {
 $("fl").animate([
 { opacity: 0.7, boxShadow: "inset 0 0 95px 30px #fbbf24" },
 { opacity: 0, boxShadow: "inset 0 0 95px 30px #fbbf24" }
 ], { duration: 480 });
 }
 await sl(220);
 if (myGame !== gameId) return;
 await Promise.all([
 an(sw, [{ opacity: 1, transform: "translateY(14px) scale(1.05)" }, { opacity: 0, transform: "translateY(26px) scale(0.95)" }], 280),
 an(vg, [{ opacity: 1 }, { opacity: 0 }], 280)
 ]);
 if (myGame !== gameId) return;
 sw.remove(); vg.remove();
}

async function perseusMirrorFx(att, def, onReflect) {
 const myGame = gameId;
 const A = seatC(att), D = seatC(def);
 const dx = A.x - D.x, dy = A.y - D.y;
 const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
 const mx = D.x + ux * 58, my = D.y + uy * 58;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;

 const mir = document.createElement("div");
 mir.style.cssText = `position:fixed;left:${mx - 48}px;top:${my - 48}px;width:96px;height:96px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 18px #e879f9) drop-shadow(0 0 32px #c084fc)`;
 mir.innerHTML = `<svg viewBox="0 0 100 100" width="96" height="96" style="overflow:visible">
 <defs>
 <linearGradient id="pmGlass" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
 <stop offset="40%" stop-color="#f5d0fe" stop-opacity="0.72"/>
 <stop offset="75%" stop-color="#a855f7" stop-opacity="0.55"/>
 <stop offset="100%" stop-color="#581c87" stop-opacity="0.88"/>
 </linearGradient>
 </defs>
 <polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="url(#pmGlass)" stroke="#fae8ff" stroke-width="3.5"/>
 <polygon points="50,14 80,32 80,68 50,86 20,68 20,32" fill="none" stroke="#e879f9" stroke-width="1.4" stroke-dasharray="5 3"/>
 <line x1="28" y1="68" x2="66" y2="24" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
 <line x1="38" y1="74" x2="72" y2="34" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
 </svg>`;
 document.body.appendChild(mir);
 snd("shield");

 await an(mir, [
 { transform: `rotate(${ang}deg) scale(0.2)`, opacity: 0 },
 { transform: `rotate(${ang}deg) scale(1.15)`, opacity: 1, offset: 0.65 },
 { transform: `rotate(${ang}deg) scale(1)`, opacity: 1 }
 ], 240, { easing: "cubic-bezier(.2,1.4,.4,1)" });
 if (myGame !== gameId) return;

 const proj = document.createElement("div");
 proj.style.cssText = `position:fixed;left:${A.x - 13}px;top:${A.y - 13}px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#fff,#f43f5e 45%,#881337);box-shadow:0 0 20px #f43f5e;z-index:75;pointer-events:none`;
 document.body.appendChild(proj);
 await an(proj, [
 { transform: "translate(0,0) scale(0.85)" },
 { transform: `translate(${mx - A.x}px,${my - A.y}px) scale(1.25)` }
 ], 220, { easing: "ease-in" });
 if (myGame !== gameId) return;

 snd("shatter");
 shock(mx, my, "#f5d0fe", 150);
 sparkBurst(mx, my, ["#ffffff", "#f5d0fe", "#e879f9", "#fde047"], 26, 125);
 an(mir, [
 { transform: `rotate(${ang}deg) scale(1)` },
 { transform: `rotate(${ang}deg) scale(1.24)`, filter: "brightness(2) drop-shadow(0 0 28px #fff)", offset: 0.35 },
 { transform: `rotate(${ang}deg) scale(1)` }
 ], 260);

 proj.style.background = "radial-gradient(circle,#fff,#e879f9 45%,#7e22ce)";
 proj.style.boxShadow = "0 0 24px #e879f9";
 strikeArrow(def, att, "#e879f9");
 await an(proj, [
 { transform: `translate(${mx - A.x}px,${my - A.y}px) scale(1.35)` },
 { transform: "translate(0,0) scale(1.1)" }
 ], 230, { easing: "cubic-bezier(.15,.85,.3,1)" });
 if (myGame !== gameId) return;
 proj.remove();

 onReflect();
 shock(A.x, A.y, "#e879f9", 165);
 sparkBurst(A.x, A.y, ["#f5d0fe", "#e879f9", "#ffffff"], 22, 115);

 await an(mir, [{ opacity: 1, transform: `rotate(${ang}deg) scale(1)` }, { opacity: 0, transform: `rotate(${ang}deg) scale(0.6)` }], 220);
 if (myGame !== gameId) return;
 mir.remove();
}

async function weirdDealFx(act, def, onSwap) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const st = $("stage").getBoundingClientRect();
 const cx = st.left + st.width / 2, cy = st.top + st.height / 2;

 const portal = document.createElement("div");
 portal.style.cssText = `position:fixed;left:${cx - 85}px;top:${cy - 85}px;width:170px;height:170px;border-radius:50%;z-index:72;pointer-events:none;background:radial-gradient(circle,rgba(192,132,252,0.45) 0%,rgba(126,34,206,0.22) 55%,transparent 75%);border:2px dashed #c084fc;box-shadow:0 0 34px #a855f7,inset 0 0 24px #c084fc`;
 document.body.appendChild(portal);
 an(portal, [
 { transform: "scale(0.2) rotate(0deg)", opacity: 0 },
 { transform: "scale(1.1) rotate(180deg)", opacity: 1, offset: 0.5 },
 { transform: "scale(0.3) rotate(360deg)", opacity: 0 }
 ], 880, { easing: "ease-in-out" }).then(() => portal.remove());

 snd("swap");
 const cardsAnims = [];
 const pairs = [[A, D, "d"], [D, A, "h"]];
 const cbId = typeof getPlayerCardBackId === "function" ? getPlayerCardBackId() : ((typeof PROFILE !== "undefined" && PROFILE && PROFILE.cardBack) || "classic");
 pairs.forEach(([from, to, kind], side) => {
 for (let k = 0; k < 5; k++) {
 const mc = document.createElement("div");
 mc.className = `card back cback-${cbId}`;
 mc.style.cssText = `position:fixed;left:${from.x - 20}px;top:${from.y - 28}px;width:40px;height:56px;border-radius:7px;z-index:74;pointer-events:none;box-shadow:0 0 14px #c084fc`;
 if (typeof applyCardBackStyle === "function") applyCardBackStyle(mc, cbId);
 mc.innerHTML = backSvg(k % 2 ? kind : "s", cbId);
 document.body.appendChild(mc);
 const ang = (side ? Math.PI : 0) + (k - 2) * 0.45;
 const orbX = cx + Math.cos(ang) * 56 - from.x;
 const orbY = cy + Math.sin(ang) * 56 - from.y;
 const endX = to.x - from.x;
 const endY = to.y - from.y;
 cardsAnims.push(
 an(mc, [
 { transform: "translate(0,0) scale(0.5) rotate(0deg)", opacity: 0 },
 { transform: `translate(${orbX}px,${orbY}px) scale(1.05) rotate(${side ? -220 : 220}deg)`, opacity: 1, offset: 0.5 },
 { transform: `translate(${endX}px,${endY}px) scale(0.55) rotate(${side ? -420 : 420}deg)`, opacity: 0 }
 ], 760, { delay: k * 45, easing: "cubic-bezier(.35,.05,.25,1)" }).then(() => mc.remove())
 );
 }
 });

 await sl(420);
 if (myGame !== gameId) return;
 onSwap();
 shock(cx, cy, "#c084fc", 190);
 sparkBurst(cx, cy, ["#e9d5ff", "#c084fc", "#fde047", "#38bdf8"], 28, 125);
 await Promise.all(cardsAnims);
}

if (!SVG_IC["7"]) SVG_IC["7"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="chCore" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="28%" stop-color="#e879f9"/><stop offset="65%" stop-color="#6b21a8"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><circle cx="18" cy="18" r="15.5" fill="url(#chCore)" stroke="#c084fc" stroke-width="1.3"/><g class="ic-spin" fill="none" stroke-linecap="round"><path d="M18 4a14 14 0 0 1 13.5 10.5A10.5 10.5 0 0 1 21 28a7.5 7.5 0 0 1-7-7.5 4.5 4.5 0 0 1 4.5-4.5" stroke="#e9d5ff" stroke-width="2"/><path d="M18 32A14 14 0 0 1 4.5 21.5 10.5 10.5 0 0 1 15 8a7.5 7.5 0 0 1 7 7.5" stroke="#a855f7" stroke-width="2.2"/><g fill="#f5d0fe" stroke="none"><polygon points="18,3 20,7 16,7"/><polygon points="32,18 28,20 28,16"/><polygon points="18,33 16,29 20,29"/><polygon points="4,18 8,16 8,20"/><polygon points="27,9 23,11 25,13"/><polygon points="9,27 13,25 11,23"/></g></g><circle class="ic-pulse" cx="18" cy="18" r="3.4" fill="#fff"/></svg>`;
if (!SVG_IC["8"]) SVG_IC["8"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_8f_cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M10 8h16c0 7-3.5 11.5-8 11.5S10 15 10 8z" fill="url(#dc_8f_cp)" stroke="#fffbeb" stroke-width="1.1"/><rect x="16.6" y="19.5" width="2.8" height="8.5" fill="#d97706"/><path d="M11.5 31h13l-2-3h-9z" fill="url(#dc_8f_cp)" stroke="#fffbeb" stroke-width="0.8"/></svg>`;

async function charybdisFx(act, def, bonusDmg, onHit) {
 const myGame = gameId;
 try {
  const D = seatC(def), pd = $("p" + def);
  strikeArrow(act, def, "#a855f7");
  await orb(act, def, "#c084fc");
  if (myGame !== gameId) return;

  const W = 196, H = 196;
  const vort = document.createElement("div");
  vort.style.cssText = `position:fixed;left:${D.x - W / 2}px;top:${D.y - H / 2}px;width:${W}px;height:${H}px;z-index:71;pointer-events:none;filter:drop-shadow(0 0 18px #9333ea) drop-shadow(0 0 32px #4c1d95)`;
  vort.innerHTML = `<svg viewBox="0 0 200 200" width="${W}" height="${H}" style="overflow:visible">
   <circle cx="100" cy="100" r="82" fill="rgba(88,28,135,0.35)" stroke="#a855f7" stroke-width="4" stroke-dasharray="36 18"/>
   <circle cx="100" cy="100" r="60" fill="none" stroke="#c084fc" stroke-width="4.5" stroke-dasharray="28 14"/>
   <circle cx="100" cy="100" r="38" fill="none" stroke="#f5d0fe" stroke-width="3.5" stroke-dasharray="18 10"/>
   <circle cx="100" cy="100" r="18" fill="#090514" stroke="#e879f9" stroke-width="2.5"/>
  </svg>`;
  document.body.appendChild(vort);
  snd("poison"); snd("thud");

  const vAnim = an(vort, [
   { transform: "scale(0.25) rotate(0deg)", opacity: 0 },
   { transform: "scale(1.12) rotate(320deg)", opacity: 1, offset: 0.55 },
   { transform: "scale(0.85) rotate(640deg)", opacity: 0 }
  ], 640, { easing: "cubic-bezier(.3,.05,.2,1)" });

  if (pd && pd.animate) {
   pd.animate([
    { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", filter: "brightness(1)" },
    { transform: "translate(-50%, -50%) scale(0.82) rotate(-8deg)", filter: "brightness(0.65) drop-shadow(0 0 24px #9333ea)", offset: 0.45 },
    { transform: "translate(-50%, -50%) scale(1.06) rotate(4deg)", filter: "brightness(1.3)", offset: 0.78 },
    { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", filter: "brightness(1)" }
   ], { duration: 560, easing: "ease-out" });
  }

  await sl(280);
  if (myGame !== gameId) return;
  onHit();
  shock(D.x, D.y, "#a855f7", bonusDmg > 0 ? 195 : 150);
  ring(D.x, D.y, "#e879f9", 140);
  sparkBurst(D.x, D.y, ["#e9d5ff", "#c084fc", "#7e22ce", "#312e81"], bonusDmg > 0 ? 28 : 18, 125);
  if (bonusDmg > 0) pop(def, `ПОЖИРАННЯ +${bonusDmg}!`, "#e879f9");
  await vAnim;
  if (myGame !== gameId) return;
  vort.remove();
 } catch (err) {
  console.error("charybdisFx error:", err);
  onHit();
 }
}

async function dionysusVineFx(act, def, onApply) {
 const myGame = gameId;
 const C = seatC(act), D = seatC(def), pl = $("p" + act);
 const vineBox = document.createElement("div");
 vineBox.style.cssText = `position:fixed;left:${C.x - 66}px;top:${C.y - 66}px;width:132px;height:132px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 14px #a855f7)`;
 vineBox.innerHTML = `<svg viewBox="0 0 132 140" width="132" height="140" style="overflow:visible">
  <path d="M18,24 Q18,12 30,12 L102,12 Q114,12 114,24 L114,98 L66,128 L18,98 Z" fill="none" stroke="#4ade80" stroke-width="4" stroke-dasharray="24 12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23,27 Q23,17 33,17 L99,17 Q109,17 109,27 L109,95 L66,122 L23,95 Z" fill="none" stroke="#a855f7" stroke-width="3.2" stroke-dasharray="16 14" stroke-linecap="round" stroke-linejoin="round"/>
  <g fill="#9333ea" stroke="#fde047" stroke-width="1.1">
   <circle cx="24" cy="18" r="4.5"/><circle cx="108" cy="18" r="4.5"/><circle cx="112" cy="96" r="4.5"/><circle cx="20" cy="96" r="4.5"/><circle cx="66" cy="126" r="5"/>
  </g>
 </svg>`;
 document.body.appendChild(vineBox);
 snd("heal");

 const vAnim = an(vineBox, [
  { transform: "scale(0.4) rotate(-45deg)", opacity: 0 },
  { transform: "scale(1.08) rotate(35deg)", opacity: 1, offset: 0.55 },
  { transform: "scale(1.2) rotate(80deg)", opacity: 0 }
 ], 580, { easing: "ease-out" });

 if (P[def] && P[def].alive) {
  orb(act, def, "#c084fc").then(() => {
   sparkBurst(D.x, D.y, ["#e9d5ff", "#c084fc", "#fde047"], 16, 85);
  });
 }

 await sl(260);
 if (myGame !== gameId) return;
 onApply();
 shock(C.x, C.y, "#a855f7", 150);
 sparkBurst(C.x, C.y, ["#4ade80", "#c084fc", "#fde047", "#ffffff"], 22, 100);
 if (pl && pl.animate) {
  pl.animate([
   { filter: "brightness(1)" },
   { filter: "brightness(1.35) drop-shadow(0 0 20px #a855f7)" },
   { filter: "brightness(1)" }
  ], { duration: 460 });
 }
 await vAnim;
 if (myGame !== gameId) return;
 vineBox.remove();
}

async function destroyerFx(act, def, otherIds, onMainHit, onSplashHit) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def);
  const dx = D.x - A.x, dy = D.y - A.y;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;

  const vort = document.createElement("div");
  vort.style.cssText = `position:fixed;left:${A.x - 62}px;top:${A.y - 62}px;width:124px;height:124px;z-index:72;pointer-events:none;filter:drop-shadow(0 0 18px #f59e0b)`;
  vort.innerHTML = `<svg viewBox="0 0 120 120" width="124" height="124" style="overflow:visible">
   <circle cx="60" cy="60" r="50" fill="rgba(245,158,11,0.16)" stroke="#fde047" stroke-width="3.5" stroke-dasharray="28 14"/>
   <circle cx="60" cy="60" r="34" fill="none" stroke="#fffbeb" stroke-width="2.5" stroke-dasharray="18 10"/>
   <circle cx="60" cy="60" r="18" fill="radial-gradient(#fffbeb,#f59e0b)" opacity="0.8"/>
  </svg>`;
  document.body.appendChild(vort);
  snd("swap");
  sparkBurst(A.x, A.y, ["#fffbeb", "#fde047", "#f59e0b"], 18, 85);

  const spear = document.createElement("div");
  spear.style.cssText = `position:fixed;left:${A.x - 66}px;top:${A.y - 26}px;width:132px;height:52px;z-index:75;pointer-events:none;transform-origin:50% 50%;filter:drop-shadow(0 0 18px #fde047) drop-shadow(0 0 32px #f59e0b)`;
  spear.innerHTML = `<svg viewBox="0 0 140 52" width="132" height="52" style="overflow:visible">
   <defs>
    <linearGradient id="desBladeG" x1="0" y1="0" x2="1" y2="0">
     <stop offset="0%" stop-color="#78350f"/>
     <stop offset="35%" stop-color="#f59e0b"/>
     <stop offset="72%" stop-color="#fde047"/>
     <stop offset="100%" stop-color="#fffbeb"/>
    </linearGradient>
   </defs>
   <polygon points="4,26 24,14 34,26 24,38" fill="#f59e0b" stroke="#fffbeb" stroke-width="1.4"/>
   <rect x="26" y="22.5" width="44" height="7" rx="3" fill="#78350f" stroke="#fde047" stroke-width="1.3"/>
   <polygon points="66,10 74,18 74,34 66,42 60,26" fill="#fde047" stroke="#fffbeb" stroke-width="1.4"/>
   <polygon points="72,14 114,16 138,26 114,36 72,38 78,26" fill="url(#desBladeG)" stroke="#fffbeb" stroke-width="1.8" stroke-linejoin="round"/>
   <line x1="76" y1="26" x2="132" y2="26" stroke="#fffbeb" stroke-width="2.2" opacity="0.95"/>
  </svg>`;
  document.body.appendChild(spear);

  await Promise.all([
   an(vort, [
    { transform: "scale(0.25) rotate(0deg)", opacity: 0 },
    { transform: "scale(1.12) rotate(210deg)", opacity: 1, offset: 0.65 },
    { transform: "scale(0.5) rotate(360deg)", opacity: 0 }
   ], 380, { easing: "ease-out" }),
   an(spear, [
    { transform: `rotate(${ang}deg) scale(0.2)`, opacity: 0 },
    { transform: `rotate(${ang}deg) scale(1.18)`, opacity: 1, offset: 0.72 },
    { transform: `rotate(${ang}deg) scale(1.05)`, opacity: 1 }
   ], 340, { easing: "cubic-bezier(.2,1.35,.4,1)" })
  ]);
  if (myGame !== gameId) return;
  vort.remove();

  const stopTrail = trail(spear, "#fde047");
  snd("throw");
  await an(spear, [
   { transform: `translate(0,0) rotate(${ang}deg) scale(1.05)` },
   { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.22)` }
  ], 195, { easing: "cubic-bezier(.65,0,1,1)" });
  if (myGame !== gameId) return;
  stopTrail();
  spear.remove();

  snd("clang");
  bell();
  onMainHit();
  shake($("p" + def));
  crackTable();
  shock(D.x, D.y, "#fde047", 220);
  ring(D.x, D.y, "#fffbeb", 165);
  starburst(D.x, D.y, "#f59e0b", 165);
  sparkBurst(D.x, D.y, ["#fffbeb", "#fde047", "#f59e0b", "#78350f"], 34, 150);
  if ($("fl") && $("fl").animate) {
   $("fl").animate([
    { opacity: 0.58, boxShadow: "inset 0 0 95px 28px #f59e0b" },
    { opacity: 0, boxShadow: "inset 0 0 95px 28px #f59e0b" }
   ], { duration: 420 });
  }

  if (otherIds && otherIds.length > 0) {
   await sl(150);
   if (myGame !== gameId) return;
   snd("shatter");
   pop(def, "РОЗКОЛ!", "#fde047");
   ring(D.x, D.y, "#fde047", 190);

   const shardAnims = otherIds.map((oi, idx) => new Promise(res => {
    const O = seatC(oi);
    const sdx = O.x - D.x, sdy = O.y - D.y;
    const dist = Math.hypot(sdx, sdy) || 1;
    const nx = -sdy / dist, ny = sdx / dist;
    const arcDir = (idx % 2 === 0 ? 1 : -1) * Math.min(85, dist * 0.24);
    const mx = D.x + sdx * 0.5 + nx * arcDir;
    const my = D.y + sdy * 0.5 + ny * arcDir;

     const subAnims = [0, 1].map(k => new Promise(r2 => {
      const sh = document.createElement("div");
      const sz = k === 0 ? 34 : 24;
      sh.style.cssText = `position:fixed;left:0;top:0;width:${sz}px;height:${sz}px;z-index:76;pointer-events:none;will-change:transform,opacity;filter:drop-shadow(0 0 12px #fde047);transform:translate3d(${(D.x - sz / 2).toFixed(1)}px,${(D.y - sz / 2).toFixed(1)}px,0)`;
      sh.innerHTML = `<svg viewBox="0 0 32 32" width="${sz}" height="${sz}"><polygon points="4,16 18,6 30,16 16,24" fill="#fde047" stroke="#fffbeb" stroke-width="1.6" stroke-linejoin="round"/><line x1="8" y1="16" x2="27" y2="16" stroke="#f59e0b" stroke-width="1.5"/></svg>`;
      (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(sh);
      if (window.MatchCleanup) MatchCleanup.trackVfx(sh);
      const DUR = 360 + k * 65, delay = idx * 45 + k * 35;
      let t0 = null, lastSp = 0;
      const step = now => {
       if (!sh.isConnected) { r2(); return false; }
       if (t0 === null) t0 = now + delay;
       const u = (now - t0) / DUR;
       if (u < 0) return true;
       if (u >= 1) { sh.style.willChange = ""; sh.remove(); r2(); return false; }
       const e = u * u * (3 - 2 * u), iu = 1 - e;
       const offK = (k === 0 ? 1 : -0.6);
       const x = iu * iu * D.x + 2 * iu * e * (mx + nx * 16 * offK) + e * e * O.x;
       const y = iu * iu * D.y + 2 * iu * e * (my + ny * 16 * offK) + e * e * O.y;
       const rot = Math.atan2(O.y - y, O.x - x) * 180 / Math.PI;
       sh.style.transform = `translate3d(${(x - sz / 2).toFixed(1)}px,${(y - sz / 2).toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) scale(${(1.1 - e * 0.15).toFixed(2)})`;
       if (now - lastSp > 36) {
        lastSp = now;
        sparkBurst(x, y, ["#fffbeb", "#fde047", "#f59e0b"], 2, 32);
       }
       return true;
      };
      if (window.FrameLimiter) FrameLimiter.animate(step);
      else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
     }));

    Promise.all(subAnims).then(() => {
     onSplashHit(oi);
     shake($("p" + oi));
     shock(O.x, O.y, "#fde047", 130);
     sparkBurst(O.x, O.y, ["#fffbeb", "#fde047", "#f59e0b"], 18, 95);
     res();
    });
   }));

   await Promise.all(shardAnims);
   if (myGame !== gameId) return;
  }
  await sl(220);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("destroyerFx error:", err);
  onMainHit();
  if (otherIds) otherIds.forEach(oi => onSplashHit(oi));
 }
}

const MIDAS_OPEN_SVG = `<svg viewBox="0 0 120 120" width="136" height="136" style="overflow:visible"><defs><linearGradient id="mPalmO" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.92"/><stop offset="50%" stop-color="#facc15" stop-opacity="0.76"/><stop offset="100%" stop-color="#991b1b" stop-opacity="0.82"/></linearGradient></defs><path d="M40 96 C30 88 26 74 28 58 L16 42 C13 38 18 32 23 34 L34 42 L36 16 C37 11 45 11 46 16 L49 38 L55 12 C56 7 64 7 65 12 L67 38 L76 15 C78 10 86 13 84 18 L79 44 L94 28 C98 24 104 29 101 34 L86 64 C82 80 76 92 64 98 C54 102 46 101 40 96 Z" fill="url(#mPalmO)" stroke="#fffbeb" stroke-width="2.4" stroke-linejoin="round"/><circle cx="58" cy="68" r="10" fill="#991b1b" fill-opacity="0.5" stroke="#fef08a" stroke-width="1.8"/><circle cx="58" cy="68" r="4" fill="#fde047"/></svg>`;
const MIDAS_FIST_SVG = `<svg viewBox="0 0 120 120" width="128" height="128" style="overflow:visible"><defs><linearGradient id="mPalmF" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95"/><stop offset="45%" stop-color="#facc15" stop-opacity="0.88"/><stop offset="100%" stop-color="#991b1b" stop-opacity="0.92"/></linearGradient></defs><rect x="28" y="34" width="64" height="54" rx="18" fill="url(#mPalmF)" stroke="#fffbeb" stroke-width="2.6"/><path d="M36 36 v22 M52 34 v24 M68 34 v24 M84 36 v22" stroke="#991b1b" stroke-width="2.6" stroke-linecap="round"/><path d="M26 56 C26 48 38 46 50 52 L64 56 C70 58 68 68 60 68 L34 66 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/><circle cx="60" cy="74" r="7" fill="#991b1b" fill-opacity="0.55" stroke="#fef08a" stroke-width="1.6"/></svg>`;

async function midasFx(act, def, onHit, onHeal) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def), pd = $("p" + def), pa = $("p" + act);

  const hand = document.createElement("div");
  hand.style.cssText = `position:fixed;left:${D.x - 68}px;top:${D.y - 78}px;width:136px;height:136px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 18px #facc15) drop-shadow(0 0 32px #b45309)`;
  hand.innerHTML = MIDAS_OPEN_SVG;
  document.body.appendChild(hand);
  snd("swap");

  await an(hand, [
   { transform: "scale(1.45) translateY(-28px)", opacity: 0 },
   { transform: "scale(1.12) translateY(-6px)", opacity: 0.94 }
  ], 250, { easing: "cubic-bezier(.2,.9,.3,1)" });
  if (myGame !== gameId) return;

  hand.innerHTML = MIDAS_FIST_SVG;
  snd("clang");
  if (pd) pd.classList.add("midas-gilded");
  ring(D.x, D.y, "#facc15", 130);
  await an(hand, [
   { transform: "scale(1.15)", opacity: 0.95 },
   { transform: "scale(0.82)", opacity: 1 }
  ], 130, { easing: "cubic-bezier(.85,0,.2,1)" });
  if (myGame !== gameId) return;

  await sl(520);
  if (myGame !== gameId) return;

  hand.remove();
  if (pd) pd.classList.remove("midas-gilded");
  snd("shatter");
  onHit();
  shake(pd);
  shock(D.x, D.y, "#facc15", 205);
  ring(D.x, D.y, "#dc2626", 155);
  starburst(D.x, D.y, "#facc15", 145);
  sparkBurst(D.x, D.y, ["#fef08a", "#facc15", "#dc2626", "#991b1b"], 30, 140);
  pop(def, "ЗОЛОТА ХВАТКА!", "#facc15");

  const sdx = A.x - D.x, sdy = A.y - D.y;
  const dist = Math.hypot(sdx, sdy) || 1;
  const nx = -sdy / dist, ny = sdx / dist;

  const coinCount = 8;
   const streamAnims = Array.from({ length: coinCount }, (_, k) => new Promise(res => {
    const isCoin = k % 2 === 0;
    const el = document.createElement("div");
    const sz = isCoin ? 15 : 11;
    el.style.cssText = isCoin
     ? `position:fixed;left:0;top:0;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;border-radius:50%;z-index:76;pointer-events:none;opacity:0;will-change:transform,opacity;background:radial-gradient(circle at 35% 30%,#fffbeb 0%,#fde047 48%,#b45309 100%);border:1.5px solid #fef08a;box-shadow:0 0 12px #facc15,0 0 22px #f59e0b`
     : `position:fixed;left:0;top:0;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;border-radius:50%;z-index:75;pointer-events:none;opacity:0;will-change:transform,opacity;background:radial-gradient(circle,#fffbeb,#facc15 55%,transparent);box-shadow:0 0 10px #fde047`;
    (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(el);
    if (window.MatchCleanup) MatchCleanup.trackVfx(el);
    const spread = ((k % 3) - 1) * 44;
    const mx = D.x + sdx * 0.5 + nx * (52 + spread);
    const my = D.y + sdy * 0.5 + ny * (52 + spread) - 28;
    const DUR = 480, delay = k * 42;
    let t0 = null, lastTr = 0;
    const step = now => {
     if (!el.isConnected) { res(); return false; }
     if (t0 === null) t0 = now + delay;
     const u = (now - t0) / DUR;
     if (u < 0) return true;
     if (u >= 1) { el.style.willChange = ""; el.remove(); res(); return false; }
     const e = u * u * (3 - 2 * u), iu = 1 - e;
     const x = iu * iu * D.x + 2 * iu * e * mx + e * e * A.x;
     const y = iu * iu * D.y + 2 * iu * e * my + e * e * A.y;
     el.style.opacity = "1";
     el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(1.05 - e * 0.25).toFixed(2)}) rotateY(${Math.round(u * 540)}deg)`;
     const pScale = window.vfxParticleScale ? vfxParticleScale(false) : 1;
     if (pScale > 0 && isCoin && now - lastTr > (pScale < 1 ? 65 : 36)) {
      lastTr = now;
      const tr = document.createElement("div");
      tr.style.cssText = `position:fixed;left:${x - 4}px;top:${y - 4}px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fde047cc,transparent);z-index:74;pointer-events:none`;
      (window.getVfxLayer ? getVfxLayer() : document.body).appendChild(tr);
      an(tr, [{ opacity: 0.85, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.2)" }], 220).then(() => tr.remove());
     }
     return true;
    };
    if (window.FrameLimiter) FrameLimiter.animate(step);
    else { const f = now => { if (step(now) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
   }));

  await Promise.all(streamAnims);
  if (myGame !== gameId) return;

  snd("coins");
  snd("heal");
  onHeal();
  shock(A.x, A.y, "#facc15", 155);
  ring(A.x, A.y, "#4ade80", 130);
  sparkBurst(A.x, A.y, ["#fde047", "#4ade80", "#fffbeb", "#f59e0b"], 26, 110);
  if (pa && pa.animate) {
   pa.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.45) drop-shadow(0 0 22px #facc15) drop-shadow(0 0 32px #4ade80)" },
    { filter: "brightness(1)" }
   ], { duration: 480, easing: "ease-out" });
  }
  await sl(180);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("midasFx error:", err);
  onHit();
  onHeal();
 }
}

async function boreasBladeFx(act, def, isBonus, finalDmg, onHit) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def);
  const dx = D.x - A.x, dy = D.y - A.y;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI + 45;
  const bl = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#75d9ff" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-44 19Q-6 -46 42 -20L18 -16 29 -5Q-12 -9 -44 19ZM-28 23L2 8 -6 20Z"/></svg>', isBonus ? 96 : 82, A.x, A.y);
  bl.style.zIndex = 74;
  bl.style.filter = "drop-shadow(0 0 14px #38bdf8) drop-shadow(0 0 24px #bae6fd)";
  const stop = trail(bl, "#7dd3fc");
  snd("slice");
  await an(bl, [
   { transform: `translate(0,0) rotate(${ang - 40}deg) scale(0.75)`, opacity: 0.85 },
   { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 38}px) rotate(${ang + 18}deg) scale(1.22)`, opacity: 1, offset: 0.55 },
   { transform: `translate(${dx}px,${dy}px) rotate(${ang + 65}deg) scale(1.15)`, opacity: 1 }
  ], 300, { easing: "cubic-bezier(.2,.85,.3,1)" });
  if (myGame !== gameId) return;
  stop(); bl.remove();

  const slash = document.createElement("div");
  slash.style.cssText = `position:fixed;left:${D.x - 84}px;top:${D.y - 3}px;width:168px;height:6px;border-radius:99px;background:linear-gradient(90deg,transparent,#38bdf8,#e0f2fe,#ffffff,#38bdf8,transparent);box-shadow:0 0 18px #38bdf8;z-index:75;pointer-events:none`;
  document.body.appendChild(slash);
  an(slash, [
   { transform: "rotate(-32deg) scaleX(0.15)", opacity: 1 },
   { transform: "rotate(-32deg) scaleX(1.2)", opacity: 1, offset: 0.45 },
   { transform: "rotate(-32deg) scaleX(1.5)", opacity: 0 }
  ], 320, { easing: "ease-out" }).then(() => slash.remove());

  onHit();
  shake($("p" + def));
  shock(D.x, D.y, "#38bdf8", isBonus ? 175 : 135);
  sparkBurst(D.x, D.y, ["#ffffff", "#e0f2fe", "#7dd3fc", "#0284c7"], isBonus ? 24 : 14, isBonus ? 120 : 85);
  if (isBonus) {
   snd("ice");
   frostShards(D.x, D.y, 18, 95);
   ring(D.x, D.y, "#bae6fd", 145);
   pop(def, `−${finalDmg} (МОРОЗ)`, "#7dd3fc");
  }
  await sl(260);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("boreasBladeFx error:", err);
  onHit();
 }
}

async function apolloArrowFx(act, def, ignoredDebuff, onHit) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def);
  const dx = D.x - A.x, dy = D.y - A.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;

  const beam = document.createElement("div");
  beam.style.cssText = `position:fixed;left:${A.x}px;top:${A.y - 3}px;width:${dist}px;height:6px;transform-origin:0 50%;transform:rotate(${ang}deg) scaleX(0);border-radius:99px;z-index:73;pointer-events:none;background:linear-gradient(90deg,rgba(45,212,191,0.1),#2dd4bf 35%,#fde047 75%,#ffffff);box-shadow:0 0 16px #fde047,0 0 26px #2dd4bf`;
  document.body.appendChild(beam);

  const arrow = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#ffdd58" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-39 23L-27 21 12 -18 4 -21 40 -40 21 -5 18 -13 -21 27 -23 39 -40 40Z"/></svg>', 84, A.x, A.y);
  arrow.style.zIndex = 75;
  arrow.style.filter = "drop-shadow(0 0 14px #fde047) drop-shadow(0 0 22px #2dd4bf)";
  const rot = ang + 45;
  snd("throw"); snd("slice");

  await Promise.all([
   an(beam, [
    { transform: `rotate(${ang}deg) scaleX(0)`, opacity: 0.9 },
    { transform: `rotate(${ang}deg) scaleX(1)`, opacity: 1 }
   ], 175, { easing: "cubic-bezier(.2,.9,.3,1)" }),
   an(arrow, [
    { transform: `translate(0,0) rotate(${rot}deg) scale(0.85)`, opacity: 1 },
    { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(1.15)`, opacity: 1 }
   ], 175, { easing: "cubic-bezier(.2,.9,.3,1)" })
  ]);
  if (myGame !== gameId) return;
  arrow.remove();

  onHit();
  shake($("p" + def));
  shock(D.x, D.y, "#fde047", 155);
  ring(D.x, D.y, "#2dd4bf", 120);
  sparkBurst(D.x, D.y, ["#ffffff", "#fef08a", "#2dd4bf", "#f59e0b"], 22, 115);
  if (ignoredDebuff) pop(act, "ЧИСТИЙ ПОСТРІЛ!", "#fde047");

  await an(beam, [{ opacity: 0.95 }, { opacity: 0 }], 340, { easing: "ease-out" });
  if (myGame !== gameId) return;
  beam.remove();
 } catch (err) {
  console.error("apolloArrowFx error:", err);
  onHit();
 }
}

async function moiraiBrandFx(act, def, isFatal, finalDmg, onHit) {
 const myGame = gameId;
 try {
  const D = seatC(def);
  const thread = document.createElement("div");
  thread.style.cssText = `position:fixed;left:${D.x - 115}px;top:${D.y - 4}px;width:230px;height:8px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 10px #c084fc)`;
  thread.innerHTML = `<svg viewBox="0 0 230 8" width="230" height="8"><path d="M0 4 Q58 0 115 4 T230 4" fill="none" stroke="#f5d0fe" stroke-width="2.4" stroke-dasharray="6 3"/><line x1="0" y1="4" x2="230" y2="4" stroke="#a855f7" stroke-width="1.3"/></svg>`;
  document.body.appendChild(thread);
  snd("swap");

  await an(thread, [
   { transform: "scaleX(0.1)", opacity: 0 },
   { transform: "scaleX(1)", opacity: 1 }
  ], 260, { easing: "ease-out" });
  if (myGame !== gameId) return;

  const arc = document.createElement("div");
  arc.style.cssText = `position:fixed;left:${D.x - 78}px;top:${D.y - 78}px;width:156px;height:156px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 16px #e879f9)`;
  arc.innerHTML = `<svg viewBox="0 0 156 156" width="156" height="156"><path d="M22 134 Q78 24 134 22" fill="none" stroke="${isFatal ? "#ffffff" : "#e879f9"}" stroke-width="${isFatal ? 6 : 4}" stroke-linecap="round"/><path d="M26 130 Q78 28 130 26" fill="none" stroke="#a855f7" stroke-width="9" opacity="0.45" stroke-linecap="round"/></svg>`;
  document.body.appendChild(arc);
  snd("slice");
  if (isFatal) snd("shatter");

  await an(arc, [
   { transform: "scale(0.35) rotate(-45deg)", opacity: 0 },
   { transform: "scale(1.18) rotate(8deg)", opacity: 1, offset: 0.45 },
   { transform: "scale(1.32) rotate(22deg)", opacity: 0 }
  ], 280, { easing: "cubic-bezier(.2,.9,.3,1)" });
  if (myGame !== gameId) return;
  arc.remove();

  an(thread, [
   { transform: "scaleX(1)", opacity: 1 },
   { transform: "scaleX(1.35) scaleY(0.2)", opacity: 0 }
  ], 220).then(() => thread.remove());

  onHit();
  shake($("p" + def));
  shock(D.x, D.y, isFatal ? "#e879f9" : "#a855f7", isFatal ? 210 : 150);
  ring(D.x, D.y, "#f5d0fe", isFatal ? 170 : 120);
  sparkBurst(D.x, D.y, ["#ffffff", "#f5d0fe", "#c084fc", "#7e22ce"], isFatal ? 32 : 18, isFatal ? 140 : 95);
  if (isFatal) {
   pop(def, `−${finalDmg} ДОЛЯ`, "#e879f9");
   if ($("fl") && $("fl").animate) {
    $("fl").animate([
     { opacity: 0.55, boxShadow: "inset 0 0 95px 28px #a855f7" },
     { opacity: 0, boxShadow: "inset 0 0 95px 28px #a855f7" }
    ], { duration: 420 });
   }
  }
  await sl(260);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("moiraiBrandFx error:", err);
  onHit();
 }
}

async function scyllaVortexFx(act, def, onHit) {
 const myGame = gameId;
 try {
  const D = seatC(def), pd = $("p" + def);
  strikeArrow(act, def, "#c084fc");
  await orb(act, def, "#a855f7");
  if (myGame !== gameId) return;

  const W = 186, H = 186;
  const spir = document.createElement("div");
  spir.style.cssText = `position:fixed;left:${D.x - W / 2}px;top:${D.y - H / 2}px;width:${W}px;height:${H}px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 16px #a855f7)`;
  spir.innerHTML = `<svg viewBox="0 0 186 186" width="${W}" height="${H}" style="overflow:visible">
   <path d="M93 16 A77 77 0 1 1 20 120" fill="none" stroke="#c084fc" stroke-width="5" stroke-linecap="round"/>
   <path d="M93 36 A57 57 0 1 1 40 112" fill="none" stroke="#e879f9" stroke-width="4" stroke-linecap="round"/>
   <path d="M93 56 A37 37 0 1 1 60 106" fill="none" stroke="#f5d0fe" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  document.body.appendChild(spir);
  snd("poison"); snd("swap");

  const sAnim = an(spir, [
   { transform: "scale(0.3) rotate(0deg)", opacity: 0 },
   { transform: "scale(1.1) rotate(300deg)", opacity: 1, offset: 0.5 },
   { transform: "scale(1.3) rotate(600deg)", opacity: 0 }
  ], 580, { easing: "ease-out" });

  if (pd && pd.animate) {
   pd.animate([
    { transform: "translate(-50%, -50%) rotate(0deg)" },
    { transform: "translate(-50%, -50%) rotate(-10deg) scale(0.95)", offset: 0.35 },
    { transform: "translate(-50%, -50%) rotate(10deg) scale(1.04)", offset: 0.7 },
    { transform: "translate(-50%, -50%) rotate(0deg)" }
   ], { duration: 480 });
  }

  await sl(240);
  if (myGame !== gameId) return;
  onHit();
  shock(D.x, D.y, "#c084fc", 165);
  sparkBurst(D.x, D.y, ["#f5d0fe", "#c084fc", "#38bdf8", "#7e22ce"], 26, 115);
  pop(def, "ДЕЗОРІЄНТАЦІЯ (−50% ХІЛ)", "#c084fc");
  await sAnim;
  if (myGame !== gameId) return;
  spir.remove();
 } catch (err) {
  console.error("scyllaVortexFx error:", err);
  onHit();
 }
}

async function aresWrathFx(act, def, isEnraged, finalDmg, onHit) {
 const myGame = gameId;
 try {
  const D = seatC(def);
  if (isEnraged && $("fl") && $("fl").animate) {
   $("fl").animate([
    { opacity: 0.85, boxShadow: "inset 0 0 110px 36px #dc2626" },
    { opacity: 0.3, boxShadow: "inset 0 0 90px 26px #991b1b", offset: 0.55 },
    { opacity: 0, boxShadow: "inset 0 0 90px 26px #dc2626" }
   ], { duration: 680 });
  }

  const sw = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#ff704b" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-38 36L15 -32 41 -42 32 -16 -27 31ZM-39 10L-11 40 -6 30Z"/></svg>', isEnraged ? 124 : 104, D.x - 58, D.y - 68);
  sw.style.zIndex = 75;
  sw.style.filter = isEnraged
   ? "drop-shadow(0 0 22px #ef4444) drop-shadow(0 0 38px #991b1b)"
   : "drop-shadow(0 0 14px #dc2626)";
  snd("whoosh");

  await an(sw, [
   { transform: "translate(-30px,-35px) rotate(-55deg) scale(0.7)", opacity: 0 },
   { transform: "translate(0,0) rotate(-32deg) scale(1.18)", opacity: 1, offset: 0.45 },
   { transform: "translate(82px,86px) rotate(48deg) scale(1.28)", opacity: 1 }
  ], 260, { easing: "cubic-bezier(.75,0,.15,1)" });
  if (myGame !== gameId) return;

  const cut = document.createElement("div");
  cut.style.cssText = `position:fixed;left:${D.x - 105}px;top:${D.y - 5}px;width:210px;height:10px;border-radius:99px;background:linear-gradient(90deg,transparent,#7f1d1d,#ef4444,#fef08a,#ef4444,transparent);box-shadow:0 0 24px #dc2626;z-index:76;pointer-events:none`;
  document.body.appendChild(cut);
  an(cut, [
   { transform: "rotate(42deg) scaleX(0.15)", opacity: 1 },
   { transform: "rotate(42deg) scaleX(1.25)", opacity: 1, offset: 0.4 },
   { transform: "rotate(42deg) scaleX(1.55)", opacity: 0 }
  ], 380).then(() => cut.remove());

  snd("slice");
  onHit();
  crackTable();
  shake($("p" + def));
  shake($("table"));
  shock(D.x, D.y, "#dc2626", isEnraged ? 225 : 175);
  starburst(D.x, D.y, "#ef4444", isEnraged ? 165 : 125);
  sparkBurst(D.x, D.y, ["#fef08a", "#ef4444", "#991b1b", "#ffffff"], isEnraged ? 34 : 22, isEnraged ? 155 : 115);
  if (isEnraged) {
   bigImpact(42);
   pop(def, `ГНІВ АРЕСА −${finalDmg}!`, "#fca5a5");
  }
  await an(sw, [{ opacity: 1 }, { opacity: 0, transform: "translate(105px,110px) rotate(62deg) scale(0.9)" }], 220);
  if (myGame !== gameId) return;
  sw.remove();
 } catch (err) {
  console.error("aresWrathFx error:", err);
  onHit();
 }
}

async function typhonHammerFx(act, def, willShatter, onHit, onShatter) {
 const myGame = gameId;
 try {
  const D = seatC(def);
  const hm = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#8ebaff" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-37 -39H38L29 -13 10 -11 2 36 -8 36 -12 -11 -31 -16ZM-22 -9L-31 14 -23 9 -29 32 -11 2Z"/></svg>', 124, D.x, D.y - 120);
  hm.style.zIndex = 75;
  hm.style.filter = "drop-shadow(0 0 20px #ea580c) drop-shadow(0 0 36px #dc2626)";
  snd("whoosh");

  await an(hm, [
   { transform: "translateY(-70px) rotate(-55deg) scale(0.8)", opacity: 0 },
   { transform: "translateY(-20px) rotate(-18deg) scale(1.22)", opacity: 1, offset: 0.45 },
   { transform: "translateY(112px) rotate(28deg) scale(1.18)", opacity: 1 }
  ], 300, { easing: "cubic-bezier(.75,0,1,1)" });
  if (myGame !== gameId) return;

  snd("thud");
  onHit();
  crackTable();
  squash(def);
  shake($("p" + def));
  shock(D.x, D.y, "#ea580c", 190);
  sparkBurst(D.x, D.y, ["#fde047", "#f97316", "#dc2626", "#292524"], 28, 135);

  if (willShatter) {
   await sl(180);
   if (myGame !== gameId) return;
   snd("shatter");
   if (onShatter) onShatter();
   shock(D.x, D.y, "#ef4444", 240);
   ring(D.x, D.y, "#fde047", 185);
   starburst(D.x, D.y, "#f97316", 170);
   sparkBurst(D.x, D.y, ["#ffffff", "#fde047", "#fb923c", "#dc2626"], 36, 165);
   pop(def, "РОЗБИТТЯ +12 МАГМА!", "#fde047");
  }

  await an(hm, [{ opacity: 1 }, { opacity: 0, transform: "translateY(125px) rotate(40deg) scale(0.9)" }], 240);
  if (myGame !== gameId) return;
  hm.remove();
 } catch (err) {
  console.error("typhonHammerFx error:", err);
  onHit();
  if (willShatter && onShatter) onShatter();
 }
}

async function gorgonStrikeFx(act, def, onHit, onRecoil) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def);
  const dx = D.x - A.x, dy = D.y - A.y;
  const fg = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#bbf64f" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-37 -32Q-13 -7 17 -13L31 -25Q31 16 -37 -32M-40 -9Q-10 27 40 -3Q12 41 -40 -9M-31 16Q0 41 21 20Q21 48 -31 16"/></svg>', 88, A.x, A.y);
  fg.style.zIndex = 74;
  fg.style.filter = "drop-shadow(0 0 14px #f43f5e) drop-shadow(0 0 20px #84cc16)";
  const stop = trail(fg, "#e11d48");
  snd("slice");

  await an(fg, [
   { transform: "translate(0,0) scale(0.75)", opacity: 0.9 },
   { transform: `translate(${dx}px,${dy}px) scale(1.22)`, opacity: 1 }
  ], 260, { easing: "cubic-bezier(.25,.9,.3,1)" });
  if (myGame !== gameId) return;
  stop(); fg.remove();

  onHit();
  snd("poison");
  shake($("p" + def));
  shock(D.x, D.y, "#e11d48", 165);
  ring(D.x, D.y, "#84cc16", 130);
  sparkBurst(D.x, D.y, ["#e11d48", "#a3e635", "#fb7185", "#365314"], 28, 125);

  const drops = [0, 1, 2, 3].map(k => new Promise(res => {
   const dr = document.createElement("div");
   const col = k % 2 ? "#a3e635" : "#e11d48";
   dr.style.cssText = `position:fixed;left:${D.x - 6}px;top:${D.y - 6}px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#fff,${col} 55%,#1a2e05);box-shadow:0 0 10px ${col};z-index:75;pointer-events:none`;
   document.body.appendChild(dr);
   const offX = (k - 1.5) * 26, offY = -36 - (k % 2) * 18;
   an(dr, [
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${(A.x - D.x) * 0.5 + offX}px,${(A.y - D.y) * 0.5 + offY}px) scale(1.15)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${A.x - D.x}px,${A.y - D.y}px) scale(0.7)`, opacity: 0.9 }
   ], 340, { delay: k * 35, easing: "ease-in-out" }).then(() => { dr.remove(); res(); });
  }));
  await Promise.all(drops);
  if (myGame !== gameId) return;
  if (onRecoil) onRecoil();
  burst(act, "#84cc16");
  burst(act, "#e11d48");
  shake($("p" + act));
  await sl(180);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("gorgonStrikeFx error:", err);
  onHit();
  if (onRecoil) onRecoil();
 }
}

async function fireWrathFx(act, def, isBonus, onHit) {
 const myGame = gameId;
 let applied = false;
 try {
  const D = seatC(def);
  const met = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#ff6b24" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-29 -7L-5 -42 0 -19 40 -44 30 -10 45 -19 10 26Q-43 43 -29 -7ZM-27 3L-11 -12 9 -7 14 11 -2 26 -19 22Z"/></svg>', isBonus ? 124 : 104, D.x + 110, D.y - 180);
  met.style.zIndex = 75;
  met.style.filter = "drop-shadow(0 0 22px #f97316) drop-shadow(0 0 38px #ef4444)";
  const stop = trail(met, "#f97316");
  snd("whoosh");

  await an(met, [
   { transform: "translate(60px,-110px) rotate(135deg) scale(0.75)", opacity: 0 },
   { transform: "translate(-110px,180px) rotate(135deg) scale(1.3)", opacity: 1 }
  ], 270, { easing: "cubic-bezier(.7,0,1,1)" });
  if (myGame !== gameId) return;
  stop(); met.remove();
  if (myGame !== gameId) return;
  applied = true;
  onHit();
  snd("forgeFlame");
  crackTable();
  shake($("p" + def));
  shock(D.x, D.y, "#f97316", isBonus ? 235 : 185);
  ring(D.x, D.y, "#fde047", isBonus ? 190 : 140);
  starburst(D.x, D.y, "#ef4444", isBonus ? 175 : 135);
  sparkBurst(D.x, D.y, ["#ffffff", "#fef08a", "#fb923c", "#dc2626"], isBonus ? 36 : 24, isBonus ? 160 : 120);
  if (isBonus) pop(def, "+8 КАРА ВОГНЮ!", "#fde047");
  await sl(260);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("fireWrathFx error:", err);
  if (!applied && myGame === gameId) onHit();
 }
}

async function zeusHandFx(act, def, isBoosted, strippedColors, onHit) {
 const myGame = gameId;
 try {
  const D = seatC(def), W = innerWidth, H = innerHeight;
  const vg = document.createElement("div");
  vg.style.cssText = `position:fixed;inset:0;z-index:70;pointer-events:none;opacity:0;background:radial-gradient(circle at ${D.x}px ${D.y}px, rgba(250,204,21,0.22) 0, rgba(15,23,42,0.72) 48%, rgba(2,4,12,0.92) 88%)`;
  document.body.appendChild(vg);
  snd("wind");
  await an(vg, [{ opacity: 0 }, { opacity: 1 }], 220);
  if (myGame !== gameId) return;

  const jit = k => (Math.random() - 0.5) * k;
  let bd = `M${D.x + jit(36)} -20`;
  const steps = 10, branches = [];
  for (let k = 1; k <= steps; k++) {
   const y = -20 + (D.y + 20) * k / steps;
   const x = k === steps ? D.x : D.x + jit(68 * (1 - k / steps) + 10);
   bd += `L${x.toFixed(1)} ${y.toFixed(1)}`;
   if (k > 2 && k < steps && Math.random() < 0.72) {
    branches.push(`M${x.toFixed(1)} ${y.toFixed(1)}l${jit(150).toFixed(1)} ${(35 + Math.random() * 55).toFixed(1)}l${jit(55).toFixed(1)} ${(20 + Math.random() * 40).toFixed(1)}`);
   }
  }
  const bolt = document.createElement("div");
  bolt.style.cssText = "position:fixed;inset:0;z-index:76;pointer-events:none;filter:drop-shadow(0 0 18px #facc15) drop-shadow(0 0 34px #38bdf8)";
  bolt.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g fill="none" stroke-linejoin="bevel" stroke-linecap="round"><path d="${bd}${branches.join("")}" stroke="#facc15" stroke-width="${isBoosted ? 16 : 12}" opacity=".65"/><path d="${bd}" stroke="#ffffff" stroke-width="${isBoosted ? 6 : 4.5}"/><path d="${branches.join("")}" stroke="#fef08a" stroke-width="2.5"/></g></svg>`;

  const fl = document.createElement("div");
  fl.style.cssText = "position:fixed;inset:0;z-index:75;pointer-events:none;background:radial-gradient(circle,#ffffff 0,#fef08a 42%,#f59e0b 100%)";
  document.body.append(fl, bolt);

  onHit();
  snd("shatter");
  crackTable();
  bigImpact(isBoosted ? 60 : 45);
  shake($("p" + def));
  shock(D.x, D.y, "#ffffff", 180);
  MatchCleanup.setTimeout(() => shock(D.x, D.y, "#fde047", 270), 65);
  MatchCleanup.setTimeout(() => shock(D.x, D.y, "#38bdf8", 350), 130);
  starburst(D.x, D.y, "#fde047", 190);
  sparkBurst(D.x, D.y, ["#ffffff", "#fef08a", "#facc15", "#38bdf8"], 42, 175);

  const cols = (strippedColors && strippedColors.length) ? strippedColors : ["#38bdf8", "#4ade80", "#fde047"];
  if (strippedColors && strippedColors.length) {
   for (let k = 0; k < Math.min(14, strippedColors.length * 4); k++) {
    const sh = document.createElement("div");
    const col = cols[k % cols.length];
    sh.style.cssText = `position:fixed;left:${D.x - 6}px;top:${D.y - 6}px;width:12px;height:12px;border-radius:3px;background:${col};border:1px solid #fff;box-shadow:0 0 10px ${col};z-index:77;pointer-events:none`;
    document.body.appendChild(sh);
    const a = (Math.PI * 2 * k) / 14, dist = 70 + Math.random() * 85;
    an(sh, [
     { transform: "translate(0,0) scale(1.2) rotate(0deg)", opacity: 1 },
     { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(0.2) rotate(260deg)`, opacity: 0 }
    ], 560, { easing: "ease-out" }).then(() => sh.remove());
   }
   pop(def, "БАФИ ЗНЯТО!", "#fde047");
  }
  if (isBoosted) pop(def, "ГНІВ ОЛІМПУ +15!", "#ffffff");

  await Promise.all([
   an(fl, [{ opacity: 0.95 }, { opacity: 0 }], 360),
   an(bolt, [{ opacity: 1 }, { opacity: 0.25, offset: 0.25 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], 440)
  ]);
  if (myGame !== gameId) return;
  fl.remove(); bolt.remove();
  await an(vg, [{ opacity: 1 }, { opacity: 0 }], 240);
  if (myGame !== gameId) return;
  vg.remove();
 } catch (err) {
  console.error("zeusHandFx error:", err);
  onHit();
 }
}

async function charonWrathFx(act, def, isExec, onHit, onSteal) {
 const myGame = gameId;
 try {
  const A = seatC(act), D = seatC(def);
  const vg = document.createElement("div");
  vg.style.cssText = `position:fixed;inset:0;z-index:70;pointer-events:none;opacity:0;background:radial-gradient(circle at ${D.x}px ${D.y}px, rgba(250,204,21,0.16) 0, rgba(15,23,42,0.72) 45%, rgba(2,2,8,0.92) 86%)`;
  document.body.appendChild(vg);
  snd("swap");
  await an(vg, [{ opacity: 0 }, { opacity: 1 }], 220);
  if (myGame !== gameId) return;

  const vort = document.createElement("div");
  vort.style.cssText = `position:fixed;left:${D.x - 98}px;top:${D.y - 98}px;width:196px;height:196px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 18px #facc15)`;
  vort.innerHTML = `<svg viewBox="0 0 196 196" width="196" height="196"><circle cx="98" cy="98" r="80" fill="rgba(9,9,18,0.45)" stroke="#fde047" stroke-width="3.5" stroke-dasharray="30 16"/><circle cx="98" cy="98" r="56" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="22 14"/><circle cx="98" cy="98" r="32" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="14 10"/></svg>`;
  document.body.appendChild(vort);
  const vAnim = an(vort, [
   { transform: "scale(0.3) rotate(0deg)", opacity: 0 },
   { transform: "scale(1.1) rotate(260deg)", opacity: 1, offset: 0.5 },
   { transform: "scale(1.28) rotate(520deg)", opacity: 0 }
  ], 680, { easing: "ease-out" });

  const oar = fxBox('<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path fill="#9eded7" stroke="#fff4d6" stroke-linejoin="round" stroke-width="2.3" d="M-40 39L-27 3 32 -36 40 -30 -5 18ZM-39 13L-8 -12 -22 -17Z"/></svg>', 118, D.x - 110, D.y - 40);
  oar.style.zIndex = 75;
  oar.style.filter = "drop-shadow(0 0 20px #fde047) drop-shadow(0 0 32px #000000)";
  snd("slice");
  await an(oar, [
   { transform: "translate(-40px,-20px) rotate(-35deg) scale(0.8)", opacity: 0 },
   { transform: "translate(110px,40px) rotate(12deg) scale(1.25)", opacity: 1, offset: 0.5 },
   { transform: "translate(220px,60px) rotate(35deg) scale(0.95)", opacity: 0 }
  ], 340, { easing: "cubic-bezier(.3,.85,.3,1)" });
  if (myGame !== gameId) return;
  oar.remove();

  onHit();
  snd(isExec ? "thunder" : "clang");
  crackTable();
  shake($("p" + def));
  shock(D.x, D.y, "#fde047", isExec ? 240 : 190);
  sparkBurst(D.x, D.y, ["#fef08a", "#facc15", "#94a3b8", "#18181b"], isExec ? 38 : 26, 150);
  if (isExec) {
   bigImpact(55);
   pop(def, "СТІКС: СТРАТА!", "#fde047");
  }

  const stolenCard = (!isExec && onSteal) ? onSteal() : null;
  if (stolenCard) {
   const cbId = typeof getPlayerCardBackId === "function" ? getPlayerCardBackId() : ((typeof PROFILE !== "undefined" && PROFILE && PROFILE.cardBack) || "classic");
   const fly = document.createElement("div");
   fly.className = `card back cback-${cbId}`;
   fly.style.cssText = `position:fixed;left:${D.x - 24}px;top:${D.y - 34}px;width:48px;height:68px;border-radius:8px;z-index:77;pointer-events:none;box-shadow:0 0 20px #fde047`;
   if (typeof applyCardBackStyle === "function") applyCardBackStyle(fly, cbId);
   fly.innerHTML = backSvg("s", cbId);
   document.body.appendChild(fly);
   snd("swap");
   await an(fly, [
    { transform: "translate(0,0) scale(0.7) rotate(-18deg)", opacity: 0.95 },
    { transform: `translate(${(A.x - D.x) * 0.5}px,${(A.y - D.y) * 0.5 - 55}px) scale(1.2) rotate(180deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${A.x - D.x}px,${A.y - D.y}px) scale(0.65) rotate(360deg)`, opacity: 0 }
   ], 560, { easing: "cubic-bezier(.25,.8,.3,1)" });
   if (myGame !== gameId) return;
   fly.remove();
   sparkBurst(A.x, A.y, ["#fde047", "#fffbeb", "#a855f7"], 20, 95);
   pop(act, `+КАРТА: ${cardName(stolenCard)}`, "#fde047");
   pop(def, "КАРТУ ВИКРАДЕНО!", "#94a3b8");
  }

  await vAnim;
  if (myGame !== gameId) return;
  vort.remove();
  await an(vg, [{ opacity: 1 }, { opacity: 0 }], 220);
  if (myGame !== gameId) return;
  vg.remove();
 } catch (err) {
  console.error("charonWrathFx error:", err);
  onHit();
 }
}

const _isReducedMotion = () => SETTINGS.vfxLevel === "minimal" || matchMedia("(prefers-reduced-motion: reduce)").matches;

async function springKeyFx(act, isBonus, hv, onHeal) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("water");
  if (_isReducedMotion()) {
   onHeal();
   burst(act, isBonus ? "#7dd3fc" : "#4ade80");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const jet = document.createElement("div");
  jet.style.cssText = `position:fixed;left:${C.x - 42}px;top:${C.y - 68}px;width:84px;height:136px;z-index:73;pointer-events:none;background:linear-gradient(0deg,rgba(2,132,199,0.75) 0%,rgba(56,189,248,0.65) 45%,rgba(224,242,254,0.85) 85%,transparent 100%);border-radius:42px 42px 24px 24px;filter:blur(1px) drop-shadow(0 0 16px #38bdf8)`;
  document.body.appendChild(jet); nodes.push(jet);
  const jAnim = an(jet, [
   { transform: "translateY(48px) scaleY(0.15) scaleX(0.6)", opacity: 0 },
   { transform: "translateY(-4px) scaleY(1.08) scaleX(1)", opacity: 0.95, offset: 0.45 },
   { transform: "translateY(-26px) scaleY(1.2) scaleX(0.8)", opacity: 0 }
  ], 540, { easing: "cubic-bezier(.2,.85,.3,1)" });

  const bCount = isBonus ? 24 : 15;
  for (let k = 0; k < bCount; k++) {
   const b = document.createElement("div");
   const sz = 4 + Math.random() * 8;
   b.style.cssText = `position:fixed;left:${C.x + (Math.random() - 0.5) * 70 - sz / 2}px;top:${C.y + 42 + Math.random() * 18}px;width:${sz}px;height:${sz}px;border-radius:50%;border:1px solid #e0f2fe;background:radial-gradient(circle at 30% 30%,#ffffff,#7dd3fc 50%,transparent);box-shadow:0 0 8px #38bdf8;z-index:74;pointer-events:none`;
   document.body.appendChild(b); nodes.push(b);
   an(b, [
    { transform: "translate(0,0) scale(0.4)", opacity: 0 },
    { transform: `translate(${(Math.random() - 0.5) * 44}px,-${68 + Math.random() * 62}px) scale(1.1)`, opacity: 0.95, offset: 0.55 },
    { transform: `translate(${(Math.random() - 0.5) * 58}px,-${115 + Math.random() * 55}px) scale(0.2)`, opacity: 0 }
   ], 520 + Math.random() * 240, { delay: Math.random() * 140, easing: "ease-out" }).then(() => b.remove());
  }

  await sl(260);
  if (myGame !== gameId) return;
  onHeal();
  shock(C.x, C.y, isBonus ? "#e2e8f0" : "#38bdf8", isBonus ? 175 : 135);
  if (isBonus) {
   ring(C.x, C.y, "#f8fafc", 150);
   ring(C.x, C.y, "#7dd3fc", 190);
   sparkBurst(C.x, C.y, ["#ffffff", "#e2e8f0", "#7dd3fc", "#38bdf8"], 26, 115);
  } else {
   sparkBurst(C.x, C.y, ["#e0f2fe", "#38bdf8", "#4ade80"], 16, 85);
  }
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: `brightness(1.38) drop-shadow(0 0 20px ${isBonus ? "#e2e8f0" : "#38bdf8"})` },
    { filter: "brightness(1)" }
   ], { duration: 420 });
  }
  await jAnim;
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("springKeyFx error:", err);
  try { onHeal(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function zephyrWingsFx(act, isBonus, hv, onHeal) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("wind");
  if (_isReducedMotion()) {
   onHeal();
   burst(act, "#7dd3fc");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const box = document.createElement("div");
  box.style.cssText = `position:fixed;left:${C.x - 86}px;top:${C.y - 86}px;width:172px;height:172px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 12px #7dd3fc)`;
  box.innerHTML = `<svg viewBox="0 0 172 172" width="172" height="172" style="overflow:visible">
   <path class="zp-a" pathLength="1" stroke-dasharray="0.45 1" stroke-dashoffset="1" d="M22 128 C6 76 34 22 86 22 C138 22 162 66 146 118" fill="none" stroke="${isBonus ? "#ffffff" : "#bae6fd"}" stroke-width="${isBonus ? 5 : 3.6}" stroke-linecap="round"/>
   <path class="zp-b" pathLength="1" stroke-dasharray="0.45 1" stroke-dashoffset="1" d="M150 128 C166 76 138 22 86 22 C34 22 10 66 26 118" fill="none" stroke="#38bdf8" stroke-width="${isBonus ? 4.4 : 3.2}" stroke-linecap="round"/>
  </svg>`;
  document.body.appendChild(box); nodes.push(box);

  const pAnims = Array.from(box.querySelectorAll("path")).map((p, idx) =>
   p.animate ? p.animate([
    { strokeDashoffset: 1, opacity: 0.2 },
    { strokeDashoffset: 0.2, opacity: 1, offset: 0.5 },
    { strokeDashoffset: -0.5, opacity: 0 }
   ], { duration: 580, delay: idx * 70, easing: "ease-out", fill: "forwards" }).finished.catch(() => {}) : sl(580)
  );

  for (let k = 0; k < (isBonus ? 10 : 6); k++) {
   const f = document.createElement("div");
   f.style.cssText = `position:fixed;left:${C.x + (Math.random() - 0.5) * 84}px;top:${C.y + 34}px;width:16px;height:16px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 6px #7dd3fc)`;
   f.innerHTML = `<svg viewBox="0 0 20 20"><path d="M17 3C10 4 5 9 3 17c5-1 10-4 12-10-2 1-3 1-5 1 2-2 5-4 7-5z" fill="${k % 2 ? "#ffffff" : "#bae6fd"}"/></svg>`;
   document.body.appendChild(f); nodes.push(f);
   an(f, [
    { transform: "translate(0,0) rotate(-20deg) scale(0.5)", opacity: 0 },
    { transform: `translate(${(Math.random() - 0.5) * 76}px,-${65 + Math.random() * 55}px) rotate(${40 + Math.random() * 90}deg) scale(1.1)`, opacity: 0.95, offset: 0.5 },
    { transform: `translate(${(Math.random() - 0.5) * 96}px,-${115 + Math.random() * 55}px) rotate(${120 + Math.random() * 90}deg) scale(0.4)`, opacity: 0 }
   ], 620 + Math.random() * 200, { delay: k * 35, easing: "ease-out" }).then(() => f.remove());
  }

  await sl(260);
  if (myGame !== gameId) return;
  onHeal();
  shock(C.x, C.y, isBonus ? "#e0f2fe" : "#7dd3fc", isBonus ? 185 : 135);
  sparkBurst(C.x, C.y, ["#ffffff", "#bae6fd", "#38bdf8", "#4ade80"], isBonus ? 26 : 16, isBonus ? 120 : 88);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: `brightness(${isBonus ? 1.5 : 1.3}) drop-shadow(0 0 22px #bae6fd)` },
    { filter: "brightness(1)" }
   ], { duration: 420 });
  }
  await Promise.all(pAnims);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("zephyrWingsFx error:", err);
  try { onHeal(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function nyxMirrorFx(act, copyBonus, hv, onHeal) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("bloom");
  if (_isReducedMotion()) {
   onHeal();
   burst(act, "#c084fc");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const mir = document.createElement("div");
  mir.style.cssText = `position:fixed;left:${C.x - 56}px;top:${C.y - 68}px;width:112px;height:136px;border-radius:50%;z-index:74;pointer-events:none;border:2.5px solid #e2e8f0;background:radial-gradient(circle at 35% 30%,rgba(245,208,254,0.45),rgba(147,51,234,0.28) 55%,rgba(15,23,42,0.5) 100%);box-shadow:0 0 24px #a855f7,inset 0 0 18px #f5d0fe;overflow:hidden`;
  const glint = document.createElement("div");
  glint.style.cssText = `position:absolute;inset:-20px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,0.85) 50%,transparent 70%)`;
  mir.appendChild(glint);
  document.body.appendChild(mir); nodes.push(mir);

  an(glint, [
   { transform: "translateX(-120px)" },
   { transform: "translateX(140px)" }
  ], 480, { easing: "ease-in-out" });

  const mAnim = an(mir, [
   { transform: "scale(0.45)", opacity: 0 },
   { transform: "scale(1.06)", opacity: 1, offset: 0.45 },
   { transform: "scale(1.22)", opacity: 0 }
  ], 580, { easing: "ease-out" });

  await sl(270);
  if (myGame !== gameId) return;
  onHeal();
  shock(C.x, C.y, "#c084fc", copyBonus > 0 ? 185 : 145);
  ring(C.x, C.y, "#f5d0fe", copyBonus > 0 ? 155 : 115);
  sparkBurst(C.x, C.y, ["#ffffff", "#f5d0fe", "#c084fc", "#4ade80"], copyBonus > 0 ? 26 : 16, 110);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.42) drop-shadow(0 0 22px #c084fc)" },
    { filter: "brightness(1)" }
   ], { duration: 440 });
  }
  await mAnim;
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("nyxMirrorFx error:", err);
  try { onHeal(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function hestiaSparkFx(act, hv, regV, hDur, onApply) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  if (_isReducedMotion()) {
   onApply();
   burst(act, "#fbbf24");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const hearth = document.createElement("div");
  hearth.style.cssText = `position:fixed;left:${C.x - 64}px;top:${C.y - 64}px;width:128px;height:128px;border-radius:50%;z-index:73;pointer-events:none;background:radial-gradient(circle,rgba(254,240,138,0.45) 0%,rgba(245,158,11,0.32) 45%,rgba(147,51,234,0.28) 72%,transparent 100%)`;
  document.body.appendChild(hearth); nodes.push(hearth);
  const hAnim = an(hearth, [
   { transform: "scale(0.35)", opacity: 0 },
   { transform: "scale(1.15)", opacity: 1, offset: 0.45 },
   { transform: "scale(1.38)", opacity: 0 }
  ], 560, { easing: "ease-out" });

  for (let k = 0; k < 20; k++) {
   const sp = document.createElement("div");
   const sz = 4 + Math.random() * 6;
   const col = ["#fef08a", "#fbbf24", "#c084fc", "#f59e0b"][k % 4];
   sp.style.cssText = `position:fixed;left:${C.x + (Math.random() - 0.5) * 76}px;top:${C.y + 38 + Math.random() * 18}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${col};box-shadow:0 0 10px ${col};z-index:74;pointer-events:none`;
   document.body.appendChild(sp); nodes.push(sp);
   an(sp, [
    { transform: "translate(0,0) scale(0.5)", opacity: 0 },
    { transform: `translate(${(Math.random() - 0.5) * 42}px,-${55 + Math.random() * 55}px) scale(1.2)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${(Math.random() - 0.5) * 56}px,-${110 + Math.random() * 48}px) scale(0.2)`, opacity: 0 }
   ], 560 + Math.random() * 220, { delay: Math.random() * 140, easing: "ease-out" }).then(() => sp.remove());
  }

  await sl(260);
  if (myGame !== gameId) return;
  onApply();
  shock(C.x, C.y, "#f59e0b", 150);
  ring(C.x, C.y, "#c084fc", 125);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.35) drop-shadow(0 0 20px #fbbf24)" },
    { filter: "brightness(1)" }
   ], { duration: 420 });
  }
  await hAnim;
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("hestiaSparkFx error:", err);
  try { onApply(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function persephoneFlowerFx(act, willCleanse, onApply) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("bloom");
  if (_isReducedMotion()) {
   onApply();
   burst(act, "#e879f9");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const petalCount = 8;
  for (let k = 0; k < petalCount; k++) {
   const ang = (k / petalCount) * Math.PI * 2;
   const pt = document.createElement("div");
   pt.style.cssText = `position:fixed;left:${C.x - 10}px;top:${C.y - 16}px;width:20px;height:32px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:linear-gradient(180deg,#f5d0fe,#9333ea 65%,#3b0764);border:1px solid #fae8ff;box-shadow:0 0 12px #c084fc;z-index:74;pointer-events:none`;
   document.body.appendChild(pt); nodes.push(pt);
   const r1 = willCleanse ? 78 : 58;
   an(pt, [
    { transform: `rotate(${ang}rad) translateY(0) scale(0.3)`, opacity: 0 },
    { transform: `rotate(${ang + 0.3}rad) translateY(-${r1 * 0.65}px) scale(1.05)`, opacity: 1, offset: 0.48 },
    { transform: `rotate(${ang + 0.65}rad) translateY(-${r1}px) scale(0.35)`, opacity: 0 }
   ], 600, { easing: "cubic-bezier(.2,.85,.3,1)" }).then(() => pt.remove());
  }

  await sl(270);
  if (myGame !== gameId) return;
  onApply();
  if (willCleanse) {
   snd("shatter");
   shock(C.x, C.y, "#fde047", 180);
   ring(C.x, C.y, "#e879f9", 145);
   sparkBurst(C.x, C.y, ["#ffffff", "#fde047", "#e879f9", "#4ade80"], 28, 120);
  } else {
   shock(C.x, C.y, "#c084fc", 140);
   sparkBurst(C.x, C.y, ["#f5d0fe", "#a855f7", "#4ade80"], 18, 90);
  }
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: `brightness(${willCleanse ? 1.5 : 1.32}) drop-shadow(0 0 22px #e879f9)` },
    { filter: "brightness(1)" }
   ], { duration: 440 });
  }
  await sl(300);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("persephoneFlowerFx error:", err);
  try { onApply(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function arcadiaEchoFx(act, hasEcho, hv, onHeal) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("wind");
  if (_isReducedMotion()) {
   onHeal();
   burst(act, "#c084fc");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  for (let k = 0; k < (hasEcho ? 3 : 2); k++) {
   const wv = document.createElement("div");
   wv.style.cssText = `position:fixed;left:${C.x - 50}px;top:${C.y - 50}px;width:100px;height:100px;border-radius:50%;border:${k === 0 ? 3.5 : 2.5}px solid ${k === 2 ? "#fde047" : "#d8b4fe"};box-shadow:0 0 18px ${k === 2 ? "#facc15" : "#a855f7"};z-index:74;pointer-events:none`;
   document.body.appendChild(wv); nodes.push(wv);
   an(wv, [
    { transform: "scale(0.3)", opacity: 0.95 },
    { transform: `scale(${1.9 + k * 0.35})`, opacity: 0 }
   ], 560, { delay: k * 120, easing: "ease-out" }).then(() => wv.remove());
  }
  notes(C.x, C.y - 12, hasEcho ? "#fde047" : "#d8b4fe", hasEcho ? 6 : 3);
  await sl(240);
  if (myGame !== gameId) return;
  onHeal();
  sparkBurst(C.x, C.y, hasEcho ? ["#fde047", "#e9d5ff", "#a855f7", "#4ade80"] : ["#e9d5ff", "#a855f7", "#4ade80"], hasEcho ? 24 : 15, 105);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.38) drop-shadow(0 0 20px #c084fc)" },
    { filter: "brightness(1)" }
   ], { duration: 420 });
  }
  await sl(300);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("arcadiaEchoFx error:", err);
  try { onHeal(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function sacrificialCupFx(act, def, hv, drainDmg, onApply) {
 const myGame = gameId;
 const nodes = [];
 try {
  const A = seatC(act), D = P[def] && P[def].alive ? seatC(def) : null, pa = $("p" + act);
  if (_isReducedMotion()) {
   onApply();
   burst(act, "#e11d48");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const cup = fxBox(SVG_IC["Δ"], 82, A.x, A.y - 26);
  cup.style.zIndex = 74;
  cup.style.filter = "drop-shadow(0 0 18px #e11d48)";
  nodes.push(cup);
  const cAnim = an(cup, [
   { transform: "scale(0.55) translateY(14px)", opacity: 0 },
   { transform: "scale(1.18) translateY(-6px)", opacity: 1, offset: 0.45 },
   { transform: "scale(1.05) translateY(-16px)", opacity: 0 }
  ], 520, { easing: "ease-out" });

  let lineAnim = Promise.resolve();
  if (D) {
   const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
   svg.setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
   svg.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:73;pointer-events:none;filter:drop-shadow(0 0 10px #f43f5e)";
   const mx = (A.x + D.x) / 2, my = (A.y + D.y) / 2 - 34;
   svg.innerHTML = `<path class="sc-thread" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M${A.x} ${A.y} Q${mx} ${my} ${D.x} ${D.y}" fill="none" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round"/>`;
   document.body.appendChild(svg); nodes.push(svg);
   const pEl = svg.querySelector(".sc-thread");
   lineAnim = pEl && pEl.animate ? pEl.animate([
    { strokeDashoffset: 1, opacity: 0.9 },
    { strokeDashoffset: 0, opacity: 1, offset: 0.55 },
    { strokeDashoffset: 0, opacity: 0 }
   ], { duration: 640, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {}) : sl(640);
  }

  await sl(280);
  if (myGame !== gameId) return;
  onApply();
  snd("poison");
  shock(A.x, A.y, "#e11d48", 165);
  ring(A.x, A.y, "#4ade80", 130);
  sparkBurst(A.x, A.y, ["#fb7185", "#e11d48", "#4ade80", "#ffe4e6"], 24, 110);
  if (D) {
   ring(D.x, D.y, "#f43f5e", 115);
   sparkBurst(D.x, D.y, ["#f43f5e", "#9f1239", "#fecdd3"], 14, 75);
  }
  if (pa && pa.animate) {
   pa.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.38) drop-shadow(0 0 20px #e11d48)" },
    { filter: "brightness(1)" }
   ], { duration: 420 });
  }
  await Promise.all([cAnim, lineAnim]);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("sacrificialCupFx error:", err);
  try { onApply(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function sacrificialTickFx(targetIdx, drainDmg) {
 const myGame = gameId;
 try {
  const C = seatC(targetIdx), pd = $("p" + targetIdx);
  pop(targetIdx, "ЖЕРТОВНИЙ КУБОК", "#f43f5e");
  snd("slice");
  if (!_isReducedMotion()) {
   shock(C.x, C.y, "#e11d48", 165);
   ring(C.x, C.y, "#fda4af", 125);
   sparkBurst(C.x, C.y, ["#e11d48", "#fb7185", "#881337"], 20, 100);
   shake(pd);
  }
  await sl(240);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("sacrificialTickFx error:", err);
 }
}

async function salamanderBloodFx(act, wasBurning, hv, onApply) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("whoosh");
  if (_isReducedMotion()) {
   onApply();
   burst(act, "#fb923c");
   await sl(180);
   if (myGame !== gameId) return;
   return;
  }
  const ringEl = document.createElement("div");
  ringEl.style.cssText = `position:fixed;left:${C.x - 68}px;top:${C.y - 68}px;width:136px;height:136px;border-radius:50%;z-index:74;pointer-events:none;border:4px solid #fb923c;background:radial-gradient(circle,rgba(254,240,138,0.36) 0%,rgba(234,88,12,0.28) 55%,transparent 75%);box-shadow:0 0 28px #f97316,inset 0 0 20px #ef4444`;
  document.body.appendChild(ringEl); nodes.push(ringEl);
  const rAnim = an(ringEl, [
   { transform: "scale(0.35) rotate(0deg)", opacity: 0 },
   { transform: "scale(1.12) rotate(160deg)", opacity: 1, offset: 0.48 },
   { transform: "scale(1.42) rotate(320deg)", opacity: 0 }
  ], 580, { easing: "ease-out" });

  await sl(250);
  if (myGame !== gameId) return;
  onApply();
  snd("shield");
  shock(C.x, C.y, "#f97316", wasBurning ? 200 : 155);
  ring(C.x, C.y, "#fde047", wasBurning ? 165 : 130);
  sparkBurst(C.x, C.y, ["#ffffff", "#fef08a", "#fb923c", "#dc2626", "#4ade80"], wasBurning ? 32 : 20, 125);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.48) drop-shadow(0 0 24px #fb923c)" },
    { filter: "brightness(1)" }
   ], { duration: 460 });
  }
  await rAnim;
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("salamanderBloodFx error:", err);
  try { onApply(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

async function treeOfLifeFx(act, hv, regV, tDur, grantRoot, onApply) {
 const myGame = gameId;
 const nodes = [];
 try {
  const C = seatC(act), pl = $("p" + act);
  snd("bloom");
  bell();
  if (_isReducedMotion()) {
   onApply();
   burst(act, "#fde047");
   await sl(200);
   if (myGame !== gameId) return;
   return;
  }
  const vg = document.createElement("div");
  vg.style.cssText = `position:fixed;inset:0;z-index:69;pointer-events:none;opacity:0;background:radial-gradient(circle at ${C.x}px ${C.y}px,rgba(253,224,71,0.28) 0%,rgba(16,185,129,0.16) 34%,rgba(4,8,16,0.78) 82%)`;
  document.body.appendChild(vg); nodes.push(vg);
  an(vg, [{ opacity: 0 }, { opacity: 1 }], 240);

  const branches = document.createElement("div");
  branches.style.cssText = `position:fixed;left:${C.x - 105}px;top:${C.y - 110}px;width:210px;height:220px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 18px #facc15) drop-shadow(0 0 32px #4ade80)`;
  branches.innerHTML = `<svg viewBox="0 0 210 220" width="210" height="220" style="overflow:visible">
   <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="tl-b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M105 198 C105 162 66 156 54 114 C44 78 68 42 105 26" stroke="#fde047" stroke-width="4.2"/>
    <path class="tl-b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M105 198 C105 162 144 156 156 114 C166 78 142 42 105 26" stroke="#fde047" stroke-width="4.2"/>
    <path class="tl-b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M64 134 C44 126 30 108 26 86 M146 134 C166 126 180 108 184 86" stroke="#4ade80" stroke-width="3"/>
    <path class="tl-b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M105 198 C84 204 64 210 46 212 M105 198 C126 204 146 210 164 212" stroke="#fbbf24" stroke-width="3.2"/>
   </g>
   <circle cx="105" cy="26" r="8" fill="#fffbeb" opacity="0.9"/>
  </svg>`;
  document.body.appendChild(branches); nodes.push(branches);

  const bAnims = Array.from(branches.querySelectorAll(".tl-b")).map((p, idx) =>
   p.animate ? p.animate([
    { strokeDashoffset: 1, opacity: 0.3 },
    { strokeDashoffset: 0, opacity: 1 }
   ], { duration: 540, delay: idx * 55, easing: "cubic-bezier(.2,.85,.3,1)", fill: "forwards" }).finished.catch(() => {}) : sl(540)
  );

  await sl(380);
  if (myGame !== gameId) return;
  onApply();
  shock(C.x, C.y, "#fde047", 230);
  ring(C.x, C.y, "#4ade80", 175);
  starburst(C.x, C.y, "#fef08a", 160);
  sparkBurst(C.x, C.y, ["#ffffff", "#fef08a", "#facc15", "#4ade80", "#a7f3d0"], 38, 155);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(1.65) drop-shadow(0 0 28px #fde047)" },
    { filter: "brightness(1)" }
   ], { duration: 560 });
  }
  await Promise.all(bAnims);
  if (myGame !== gameId) return;
  await sl(200);
  if (myGame !== gameId) return;
  await Promise.all([
   an(branches, [{ opacity: 1 }, { opacity: 0, transform: "scale(1.12)" }], 280),
   an(vg, [{ opacity: 1 }, { opacity: 0 }], 280)
  ]);
  if (myGame !== gameId) return;
 } catch (err) {
  console.error("treeOfLifeFx error:", err);
  try { onApply(); } catch (_) {}
 } finally {
  nodes.forEach(n => { try { n.remove(); } catch (_) {} });
 }
}

function lifeRootSaveFx(idx) {
 try {
  const C = seatC(idx), pl = $("p" + idx);
  snd("bloom");
  bell();
  pop(idx, "КОРІННЯ ЖИТТЯ! → 15 HP", "#fef08a");
  burst(idx, "#fde047");
  burst(idx, "#4ade80");
  if (_isReducedMotion()) return;

  const shield = document.createElement("div");
  shield.style.cssText = `position:fixed;left:${C.x - 74}px;top:${C.y - 78}px;width:148px;height:156px;z-index:78;pointer-events:none;filter:drop-shadow(0 0 22px #fde047) drop-shadow(0 0 38px #f59e0b)`;
  shield.innerHTML = `<svg viewBox="0 0 120 128" width="148" height="156" style="overflow:visible">
   <path d="M60 6 L108 26 V68 C108 98 86 116 60 124 C34 116 12 98 12 68 V26 Z" fill="rgba(250,204,21,0.28)" stroke="#fef08a" stroke-width="4"/>
   <path d="M60 24 V96 M60 54 L38 40 M60 54 L82 40 M60 84 L40 98 M60 84 L80 98" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
  document.body.appendChild(shield);
  shock(C.x, C.y, "#fde047", 240);
  ring(C.x, C.y, "#4ade80", 190);
  starburst(C.x, C.y, "#fde047", 175);
  sparkBurst(C.x, C.y, ["#ffffff", "#fef08a", "#facc15", "#4ade80"], 36, 155);
  if (pl && pl.animate) {
   pl.animate([
    { filter: "brightness(1)" },
    { filter: "brightness(2) drop-shadow(0 0 32px #fde047)" },
    { filter: "brightness(1)" }
   ], { duration: 680 });
  }
  an(shield, [
   { transform: "scale(0.35)", opacity: 0 },
   { transform: "scale(1.16)", opacity: 1, offset: 0.35 },
   { transform: "scale(1.02)", opacity: 0.95, offset: 0.72 },
   { transform: "scale(1.25)", opacity: 0 }
  ], 920, { easing: "ease-out" }).then(() => shield.remove()).catch(() => shield.remove());
 } catch (err) {
  console.error("lifeRootSaveFx error:", err);
 }
}

async function narcissusMirrorFx(act, def, stolen, onApply) {
 const myGame = gameId;
 const a = seatC(act), d = seatC(def);
 const mx = (a.x + d.x) / 2, my = (a.y + d.y) / 2;
 const el = document.createElement("div");
 el.className = "fx-spec-overlay fx-narcissus";
 el.innerHTML = SVG_IC["Σ"];
 el.style.left = `${mx}px`;
 el.style.top = `${my}px`;
 document.body.appendChild(el);
 snd("shield");
 ring(mx, my, "#34d399", 110);
 await sl(260);
 if (myGame !== gameId) return;
 if (stolen) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fx-ariadne-svg");
  svg.innerHTML = `<path d="M ${d.x} ${d.y} Q ${mx} ${my - 48} ${a.x} ${a.y}" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" opacity="0.72"/><path d="M ${d.x} ${d.y} Q ${mx} ${my - 48} ${a.x} ${a.y}" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>`;
  document.body.appendChild(svg);
  for (let i = 0; i < 12; i++) {
   const sp = document.createElement("div");
   sp.className = "fx-spark-dot";
   sp.style.background = i % 2 ? "#34d399" : "#fde047";
   sp.style.color = sp.style.background;
   sp.style.left = `${d.x}px`;
   sp.style.top = `${d.y}px`;
   document.body.appendChild(sp);
   const jx = (Math.random() - 0.5) * 32, jy = (Math.random() - 0.5) * 32;
   sp.animate([
    { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1 },
    { transform: `translate(${(a.x - d.x) * 0.5 + jx}px, ${(a.y - d.y) * 0.5 - 32 + jy}px) scale(1.1)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${a.x - d.x}px, ${a.y - d.y}px) scale(0.35)`, opacity: 0.9 }
   ], { duration: 420 + i * 22, easing: "cubic-bezier(.22,.8,.36,1)" }).finished.then(() => sp.remove()).catch(() => sp.remove());
  }
  await sl(340);
  if (myGame !== gameId) return;
  svg.remove();
  starburst(d.x, d.y, "#fde047", 110);
  burst(def, "#fde047");
  burst(act, "#34d399");
  sparkBurst(a.x, a.y, ["#34d399", "#fde047", "#fffbeb"], 16, 85);
  snd("hit");
 } else {
  ring(a.x, a.y, "#34d399", 95);
  sparkBurst(a.x, a.y, ["#34d399", "#fde047", "#a7f3d0"], 16, 75);
  burst(act, "#34d399");
  snd("heal");
 }
 if (onApply) onApply();
 await sl(250);
 if (myGame !== gameId) return;
 el.remove();
}

async function kronosChainsFx(act, def, onApply) {
 const myGame = gameId;
 const d = seatC(def);
 const ringEl = document.createElement("div");
 ringEl.className = "fx-kronos-ring";
 ringEl.style.left = `${d.x}px`;
 ringEl.style.top = `${d.y}px`;
 ringEl.innerHTML = SVG_IC["Θ"];
 document.body.appendChild(ringEl);
 snd("ice");
 frostShards(d.x, d.y, 14, 80);
 ring(d.x, d.y, "#7dd3fc", 120);
 await sl(300);
 if (myGame !== gameId) return;
 snd("shatter");
 burst(def, "#7dd3fc");
 if (onApply) onApply();
 const seatEl = $("p" + def);
 if (seatEl) {
  seatEl.classList.add("kronos-frozen-flash");
  MatchCleanup.setTimeout(() => seatEl.classList.remove("kronos-frozen-flash"), 950);
 }
 await sl(340);
 if (myGame !== gameId) return;
 ringEl.remove();
}

async function ariadneThreadFx(act, def, statusType, onApply) {
 const myGame = gameId;
 const a = seatC(act), d = seatC(def);
 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 svg.setAttribute("class", "fx-ariadne-svg");
 const cx = (a.x + d.x) / 2, cy = Math.min(a.y, d.y) - 70;
 svg.innerHTML = `<path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${d.x} ${d.y}" fill="none" stroke="#fde047" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="600"><animate attributeName="stroke-dashoffset" from="600" to="0" dur="0.38s" fill="freeze"/></path><circle cx="${d.x}" cy="${d.y}" r="36" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="10 6" opacity="0.85"/>`;
 document.body.appendChild(svg);
 snd("swap");
 if (statusType) {
  const token = document.createElement("div");
  token.className = "fx-thread-token";
  token.innerHTML = statusType === "p" ? UI_IC.skull : UI_IC.fire;
  token.style.left = `${a.x}px`;
  token.style.top = `${a.y}px`;
  document.body.appendChild(token);
  token.animate([
   { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1 },
   { transform: `translate(${(d.x - a.x) * 0.5}px, ${(d.y - a.y) * 0.5 - 45}px) scale(1.35)`, opacity: 1, offset: 0.5 },
   { transform: `translate(${d.x - a.x}px, ${d.y - a.y}px) scale(0.95)`, opacity: 1 }
  ], { duration: 430, easing: "ease-in-out" }).finished.then(() => token.remove()).catch(() => token.remove());
 }
 await sl(400);
 if (myGame !== gameId) return;
 ring(a.x, a.y, "#fde047", 96);
 burst(act, "#fde047");
 if (statusType) burst(def, statusType === "p" ? "#a3e635" : "#fb923c");
 if (onApply) onApply();
 await sl(260);
 if (myGame !== gameId) return;
 svg.remove();
}

async function hadesScepterFx(act, def, willRecoilHeal, onStrike, onRecoil) {
 const myGame = gameId;
 const a = seatC(act), d = seatC(def);
 const mx = (a.x + d.x) / 2, my = (a.y + d.y) / 2 - 22;
 const el = document.createElement("div");
 el.className = "fx-spec-overlay fx-hades";
 el.innerHTML = SVG_IC["Ψ"];
 el.style.left = `${mx}px`;
 el.style.top = `${my}px`;
 document.body.appendChild(el);
 snd("wind");
 await sl(300);
 if (myGame !== gameId) return;
 const arc = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 arc.setAttribute("class", "fx-ariadne-svg");
 const cx = (a.x + d.x) / 2, cy = Math.min(a.y, d.y) - 95;
 arc.innerHTML = `<path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${d.x} ${d.y}" fill="none" stroke="#7e22ce" stroke-width="7.5" stroke-linecap="round" opacity="0.88"/><path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${d.x} ${d.y}" fill="none" stroke="#f43f5e" stroke-width="2.8" stroke-linecap="round"/>`;
 document.body.appendChild(arc);
 burst(def, "#9333ea");
 burst(def, "#f43f5e");
 sparkBurst(d.x, d.y, ["#a855f7", "#f43f5e", "#1e1b4b"], 22, 110);
 snd("hit", 38);
 shake($("p" + def));
 if (onStrike) onStrike();
 await sl(290);
 if (myGame !== gameId) return;
 arc.remove();
 if (willRecoilHeal) {
  const healRing = document.createElement("div");
  healRing.className = "fx-hades-heal-ring";
  healRing.style.left = `${a.x}px`;
  healRing.style.top = `${a.y}px`;
  document.body.appendChild(healRing);
  snd("heal");
  burst(act, "#c084fc");
  sparkBurst(a.x, a.y, ["#c084fc", "#f5d0fe", "#e11d48"], 16, 80);
  if (onRecoil) onRecoil();
  await sl(420);
  if (myGame !== gameId) return;
  healRing.remove();
 }
 el.remove();
}

async function divineArtifactFx(act, def, card, enhanced, onHit) {
 const myGame = gameId;
 const from = seatC(act), to = seatC(def);
 const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || SETTINGS.vfxLevel === "minimal";
 const spear = card.t === "Н", seal = card.t === "А", cup = card.t === "е";
 const [contact, duration] = calm ? [100, 190] : spear ? [270, 420] : seal ? [320, 520] : cup ? [380, 600] : [520, 760];
 const center = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
 const layer = getVfxLayer();
 const pieces = [];
 const show = (svg, point, size, frames, delay = 0, length = duration - delay) => {
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;pointer-events:none;width:${size}px;height:${size}px;left:${point.x-size/2}px;top:${point.y-size/2}px`;
  el.innerHTML = svg;
  layer.appendChild(el);
  MatchCleanup.trackVfx(el);
  pieces.push(el);
  el.animate(frames, { duration: length, delay, fill: "both", easing: "linear" });
 };
 const icon = SVG_IC[card.t];
 const fade = [{opacity:0}, {opacity:1,offset:.35}, {opacity:1,offset:.65}, {opacity:0}];
 const ring = color => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="24 4"/></svg>`;
 const ray = (start, end, color, delay) => {
  const dx = end.x - start.x, dy = end.y - start.y;
  const angle = Math.atan2(dy, dx);
  show(`<svg viewBox="0 0 40 40"><path d="M0 20L30 16 40 20 30 24Z" fill="${color}"/></svg>`, start, 64, [
   {transform:`rotate(${angle}rad) scale(.2)`,opacity:0},
   {opacity:1,offset:.25},
   {transform:`translate(${dx}px,${dy}px) rotate(${angle}rad)`,opacity:1}
  ], delay, contact-delay);
 };
 if (calm) show(icon, to, 62, fade);
 else if (spear) {
  const dx = from.x - to.x, dy = from.y - to.y;
  const angle = Math.atan2(-dy, -dx) + Math.PI / 4;
  show(icon, to, 84, [
   {transform:`translate(${dx}px,${dy}px) rotate(${angle}rad)`,opacity:0},
   {transform:`translate(${dx*1.07}px,${dy*1.07}px) rotate(${angle}rad)`,opacity:1,offset:110/duration},
   {transform:`rotate(${angle}rad)`,opacity:1,offset:contact/duration},
   {transform:`rotate(${angle}rad) scale(.4)`,opacity:0}
  ]);
  ray(from,to,"#75cfff",110);
  if (enhanced) show(ring("#8deaff"),to,100,fade,195);
 } else if (seal) {
  show(ring("#ff604c"),to,94,fade);
  show(icon,to,88,[{transform:"translateY(-65px) scale(1.6)",opacity:0},
   {transform:"translateY(-36px) scale(1.3)",opacity:1,offset:.4},
   {transform:"scale(.9)",opacity:1,offset:contact/duration},{transform:"scale(1.15)",opacity:0}]);
  if (enhanced) ray({x:to.x+50,y:to.y-36},to,"#89ffc2",140);
 } else if (cup) {
  const above = {x:from.x,y:Math.max(40,from.y-80)};
  show(icon,above,78,[{transform:"translateY(26px)",opacity:0},{transform:"rotate(0deg)",opacity:1,offset:.27},
   {transform:"rotate(36deg)",opacity:1,offset:.62},{transform:"rotate(36deg)",opacity:0}]);
  ray(above,from,"#c9adff",160);
  if (enhanced) show(UI_IC.shield,from,56,fade,contact);
 } else {
  const tilt = enhanced ? -12 : 12;
  show(icon,center,104,[{transform:"scale(.5)",opacity:0},{transform:`rotate(${-tilt}deg)`,opacity:1,offset:.16},
   {transform:`rotate(${tilt}deg)`,opacity:1,offset:.29},{opacity:1,offset:.62},{opacity:0}]);
  ray(center,to,"#ffdc70",220);
  if (enhanced) ray(center,from,"#92ffd3",220);
 }
 snd(spear ? "wind" : seal ? "anvil" : cup ? "water" : "wheelTick");
 await sl(contact);
 if (myGame !== gameId) return;
 onHit();
 if (enhanced) snd(spear ? "clang" : seal ? "forgeFlame" : cup ? "shield" : "heal");
 if (!calm) sparkBurst(to.x,to.y,spear ? ["#99eaff","#fff"] : seal ? ["#ff513a","#ffa448"] : cup ? ["#cc99ff","#eddaff"] : ["#ffd461","#fff1bb"],enhanced ? 12 : 6,65);
 await sl(duration-contact);
 if (myGame !== gameId) return;
 for (const el of pieces) {
  MatchCleanup.untrackVfx(el);
  el.remove();
 }
}

async function fortuneWheelFx(act, onApply) {
 const myGame = gameId;
 const a = seatC(act);
 const el = document.createElement("div");
 el.className = "fx-spec-overlay fx-fortune-wheel";
 el.innerHTML = SVG_IC["Π"];
 el.style.left = "50%";
 el.style.top = "48%";
 document.body.appendChild(el);
 MatchCleanup.trackVfx(el);
 [0, 95, 195, 310, 445, 590].forEach(ms => MatchCleanup.setTimeout(() => snd("wheelTick"), ms));
 await sl(700);
 if (myGame !== gameId) return;
 starburst(window.innerWidth / 2, window.innerHeight * 0.48, "#facc15", 130);
 sparkBurst(a.x, a.y, ["#fde047", "#f59e0b", "#fffbeb"], 24, 105);
 burst(act, "#facc15");
 snd("coins");
 if (onApply) onApply();
 await sl(300);
 if (myGame !== gameId) return;
 MatchCleanup.untrackVfx(el);
 el.remove();
}

// ============================================================================
// VFX ДЛЯ 10 НОВИХ КАРТ ШКОДИ (V81)
// ============================================================================

// 1. Прах Фенікса (Ф): вогняний спалах, а при <40 HP — палаючі крила фенікса
async function phoenixAshFx(act, def, empowered, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 strikeArrow(act, def, empowered ? "#f97316" : "#fb923c");
 if (empowered) {
  const wings = document.createElement("div");
  wings.style.cssText = `position:fixed;left:${D.x}px;top:${D.y}px;width:210px;height:130px;margin:-65px 0 0 -105px;z-index:72;pointer-events:none;filter:drop-shadow(0 0 18px #f97316)`;
  wings.innerHTML = `<svg viewBox="0 0 210 130"><path d="M105 92C72 62 34 48 6 18C26 42 44 68 58 92C40 78 24 72 10 68C38 96 72 106 105 112C138 106 172 96 200 68C186 72 170 78 152 92C166 68 184 42 204 18C176 48 138 62 105 92Z" fill="#f97316" stroke="#fef08a" stroke-width="2.5" stroke-linejoin="round"/><path d="M105 96C80 74 52 60 28 38C46 66 74 88 105 104C136 88 164 66 182 38C158 60 130 74 105 96Z" fill="#fde047" opacity="0.82"/></svg>`;
  document.body.appendChild(wings);
  snd("wind");
  if (wings.animate) wings.animate([
   { transform: `translate(${(A.x - D.x) * 0.65}px,${(A.y - D.y) * 0.65}px) scale(0.35)`, opacity: 0 },
   { transform: "translate(0,0) scale(1.18)", opacity: 1, offset: 0.55 },
   { transform: "translate(0,-14px) scale(1.35)", opacity: 0 }
  ], { duration: 640, easing: "cubic-bezier(.2,.85,.3,1)" }).finished.then(() => wings.remove(), () => wings.remove());
  else MatchCleanup.setTimeout(() => wings.remove(), 620);
  await sl(300);
  if (myGame !== gameId) return;
  onHit();
  pop(act, "КРИЛА ФЕНІКСА (+7)!", "#fde047");
  shock(D.x, D.y, "#f97316", 180);
  sparkBurst(D.x, D.y, ["#fde047", "#f97316", "#dc2626"], 28, 120);
  shake($("p" + def));
  await sl(260);
  if (myGame !== gameId) return;
 } else {
  await orb(act, def, "#fb923c");
  if (myGame !== gameId) return;
  onHit();
  ring(D.x, D.y, "#fb923c", 110);
  sparkBurst(D.x, D.y, ["#fde047", "#fb923c"], 14, 75);
 }
}

// 2. Кров Горгони (Й): ампула розбивається на ворогу кислотно-багряним вибухом
async function gorgonBloodFx(act, def, detDmg, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 strikeArrow(act, def, detDmg > 0 ? "#a3e635" : "#e11d48");
 const amp = document.createElement("div");
 amp.style.cssText = `position:fixed;left:${A.x - 22}px;top:${A.y - 22}px;width:44px;height:44px;z-index:72;pointer-events:none;filter:drop-shadow(0 0 12px #e11d48)`;
 amp.innerHTML = SVG_IC["Й"];
 document.body.appendChild(amp);
 snd("throw");
 if (amp.animate) await amp.animate([
  { transform: "translate(0,0) scale(0.75) rotate(0deg)", opacity: 0.9 },
  { transform: `translate(${(D.x - A.x) * 0.5}px,${(D.y - A.y) * 0.5 - 55}px) scale(1.25) rotate(180deg)`, opacity: 1, offset: 0.5 },
  { transform: `translate(${D.x - A.x}px,${D.y - A.y}px) scale(1.1) rotate(340deg)`, opacity: 1 }
 ], { duration: 420, easing: "cubic-bezier(.3,.7,.4,1)" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 amp.remove();
 onHit();
 snd(detDmg > 0 ? "shatter" : "poison");
 shock(D.x, D.y, "#e11d48", detDmg > 0 ? 220 : 130);
 if (detDmg > 0) {
  ring(D.x, D.y, "#a3e635", 170);
  sparkBurst(D.x, D.y, ["#e11d48", "#a3e635", "#bef264", "#fda4af"], 34, 135);
  pop(def, `ДЕТОНАЦІЯ +${detDmg}!`, "#a3e635");
  crackTable();
 } else {
  sparkBurst(D.x, D.y, ["#e11d48", "#a3e635"], 18, 90);
 }
 shake($("p" + def));
 await sl(240);
}

// 3. Гнів Немезиди (И): багряний промінь відплати (товщина залежить від бонусу)
async function nemesisWrathFx(act, def, bonus, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const W = innerWidth, H = innerHeight;
 const beamW = 5 + Math.min(12, bonus) * 0.85;
 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 svg.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:71;pointer-events:none;filter:drop-shadow(0 0 12px #e11d48)";
 svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 svg.innerHTML = `<line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="#e11d48" stroke-width="${(beamW * 2.1).toFixed(1)}" stroke-linecap="round" opacity="0.45"/><line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="#ff4769" stroke-width="${beamW.toFixed(1)}" stroke-linecap="round"/><line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="#fef08a" stroke-width="${Math.max(1.8, beamW * 0.3).toFixed(1)}" stroke-linecap="round"/>`;
 document.body.appendChild(svg);
 snd(bonus >= 8 ? "thunder" : "slice");
 if (svg.animate) await svg.animate([
  { opacity: 0 },
  { opacity: 1, offset: 0.25 },
  { opacity: 1, offset: 0.65 },
  { opacity: 0 }
 ], { duration: 480 }).finished.catch(() => {});
 else await sl(360);
 if (myGame !== gameId) return;
 svg.remove();
 onHit();
 if (bonus > 0) pop(act, `ВІДПЛАТА +${bonus}!`, "#ff4769");
 shock(D.x, D.y, "#e11d48", 120 + bonus * 8);
 sparkBurst(D.x, D.y, ["#ff4769", "#fde047", "#991b1b"], 16 + bonus, 85 + bonus * 3);
 shake($("p" + def));
 await sl(200);
}

// 4. Кості Долі (Ч): два кубики з числами над ціллю на 0.8с + золотий спалах і хіл при дублі
async function fateDiceFx(act, def, d1, d2, isDouble, onHit, onDoubleHeal) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const wrap = document.createElement("div");
 wrap.className = "fx-dice-wrap";
 wrap.style.left = `${D.x}px`;
 wrap.style.top = `${Math.max(76, D.y - 46)}px`;
 wrap.innerHTML = `<div class="fx-die d-gold${isDouble ? " d-dbl" : ""}">${d1}</div><div class="fx-die d-purp${isDouble ? " d-dbl" : ""}">${d2}</div>`;
 document.body.appendChild(wrap);
 snd("wheelTick");
 MatchCleanup.setTimeout(() => snd("wheelTick"), 130);
 if (wrap.animate) {
  wrap.animate([
   { transform: "translate(-50%,-50%) scale(0.35) rotate(-18deg)", opacity: 0 },
   { transform: "translate(-50%,-50%) scale(1.18) rotate(5deg)", opacity: 1, offset: 0.25 },
   { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 1, offset: 0.82 },
   { transform: "translate(-50%,-62%) scale(0.85)", opacity: 0 }
  ], { duration: 820, easing: "cubic-bezier(.2,.85,.3,1)" });
 }
 await sl(520);
 if (myGame !== gameId) return;
 strikeArrow(act, def, isDouble ? "#fde047" : "#c084fc");
 onHit();
 if (isDouble) {
  snd("coins");
  pop(def, `ДУБЛЬ ${d1}:${d2} · МАКС!`, "#fde047");
  shock(D.x, D.y, "#fde047", 190);
  sparkBurst(D.x, D.y, ["#fde047", "#c084fc", "#ffffff"], 28, 125);
  await orb(def, act, "#4ade80");
  if (myGame !== gameId) return;
  if (onDoubleHeal) onDoubleHeal();
  sparkBurst(A.x, A.y, ["#4ade80", "#fde047", "#bbf7d0"], 20, 95);
 } else {
  ring(D.x, D.y, "#c084fc", 125);
  sparkBurst(D.x, D.y, ["#fde047", "#c084fc"], 16, 85);
 }
 await sl(300);
 if (myGame !== gameId) return;
 wrap.remove();
}

// 5. Мінос (Щ): важкий багряний молот судді зверху на аватар ворога
async function minosJudgeFx(act, def, bonus, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 const el = document.createElement("div");
 el.style.cssText = `position:fixed;left:${D.x - 56}px;top:${D.y - 120}px;width:112px;height:112px;z-index:73;pointer-events:none;transform-origin:82% 84%;filter:drop-shadow(0 0 18px #dc2626)`;
 el.innerHTML = `<svg viewBox="0 0 80 80"><path d="M52 72L28 34" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><rect x="10" y="14" width="44" height="24" rx="4" transform="rotate(-30 32 26)" fill="#991b1b" stroke="#fde047" stroke-width="3"/><path d="M16 28L46 12" stroke="#fecaca" stroke-width="2.2" stroke-linecap="round"/></svg>`;
 document.body.appendChild(el);
 snd("anvil");
 if (el.animate) await el.animate([
  { transform: "translateY(-65px) rotate(-52deg) scale(0.8)", opacity: 0 },
  { transform: "translateY(-15px) rotate(-32deg) scale(1.12)", opacity: 1, offset: 0.4 },
  { transform: "translateY(42px) rotate(14deg) scale(1.08)", opacity: 1, offset: 0.78 },
  { transform: "translateY(48px) rotate(18deg) scale(1)", opacity: 0 }
 ], { duration: 540, easing: "cubic-bezier(.35,.05,.65,1)" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 el.remove();
 onHit();
 snd("shatter");
 if (bonus) {
  pop(def, "ВИРОК МІНОСА (+10)!", "#fde047");
  crackTable();
 }
 shock(D.x, D.y, "#dc2626", bonus ? 225 : 150);
 sparkBurst(D.x, D.y, ["#dc2626", "#fde047", "#f97316"], bonus ? 32 : 20, bonus ? 130 : 95);
 shake($("p" + def));
 await sl(220);
}

// 6. Попіл Трої (Я): вихор розпеченого попелу та іскор
async function troyAshFx(act, def, bonus, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 strikeArrow(act, def, "#f97316");
 const swirl = document.createElement("div");
 swirl.style.cssText = `position:fixed;left:${D.x - 75}px;top:${D.y - 75}px;width:150px;height:150px;border-radius:50%;z-index:71;pointer-events:none;background:radial-gradient(circle,rgba(249,115,22,0.58) 0%,rgba(71,85,105,0.55) 48%,transparent 74%);border:2.5px dashed rgba(251,146,60,0.85)`;
 document.body.appendChild(swirl);
 snd("wind");
 if (swirl.animate) swirl.animate([
  { transform: "scale(0.3) rotate(0deg)", opacity: 0 },
  { transform: "scale(1.15) rotate(220deg)", opacity: 1, offset: 0.55 },
  { transform: "scale(1.45) rotate(380deg)", opacity: 0 }
 ], { duration: 640, easing: "ease-out" }).finished.then(() => swirl.remove(), () => swirl.remove());
 else MatchCleanup.setTimeout(() => swirl.remove(), 620);
 await sl(280);
 if (myGame !== gameId) return;
 onHit();
 if (bonus > 0) pop(act, `ПОПІЛ +${bonus}!`, "#fb923c");
 sparkBurst(D.x, D.y, ["#94a3b8", "#475569", "#f97316", "#fde047"], 26 + bonus, 115);
 shock(D.x, D.y, "#ea580c", 160);
 shake($("p" + def));
 await sl(240);
}

// 7. Спис Афіни (Ї): яскравий золотий промінь списа + скануюча блакитна хвиля
async function athenaSpearFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const W = innerWidth, H = innerHeight;
 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 svg.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:72;pointer-events:none;filter:drop-shadow(0 0 12px #fde047)";
 svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 svg.innerHTML = `<line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="#fde047" stroke-width="8" stroke-linecap="round" opacity="0.5"/><line x1="${A.x}" y1="${A.y}" x2="${D.x}" y2="${D.y}" stroke="#fffbeb" stroke-width="3.2" stroke-linecap="round"/>`;
 document.body.appendChild(svg);
 snd("slice");
 if (svg.animate) await svg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 400 }).finished.catch(() => {});
 if (myGame !== gameId) return;
 svg.remove();
 onHit();
 const scan = document.createElement("div");
 scan.style.cssText = `position:fixed;left:${D.x - 105}px;top:${D.y - 36}px;width:210px;height:72px;z-index:73;pointer-events:none;border:2px solid #38bdf8;border-radius:16px;background:linear-gradient(90deg,transparent,rgba(56,189,248,0.42),transparent);box-shadow:0 0 22px rgba(56,189,248,0.75)`;
 document.body.appendChild(scan);
 snd("shield");
 if (scan.animate) await scan.animate([
  { transform: "scaleX(0.2)", opacity: 0 },
  { transform: "scaleX(1.08)", opacity: 1, offset: 0.5 },
  { transform: "scaleX(1.25)", opacity: 0 }
 ], { duration: 480, easing: "ease-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 scan.remove();
 shock(D.x, D.y, "#38bdf8", 160);
 sparkBurst(D.x, D.y, ["#38bdf8", "#fde047", "#e0f2fe"], 22, 105);
}

// 8. Лабіринт Дедала (Л): золоті стіни лабіринту закручуються навколо ворога
async function daedalusMazeFx(act, def, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 strikeArrow(act, def, "#fbbf24");
 await orb(act, def, "#fbbf24");
 if (myGame !== gameId) return;
 onHit();
 const mz = document.createElement("div");
 mz.style.cssText = `position:fixed;left:${D.x - 74}px;top:${D.y - 74}px;width:148px;height:148px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 14px #f59e0b)`;
 mz.innerHTML = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#fde047" stroke-width="4.5" stroke-dasharray="68 18"/><circle cx="60" cy="60" r="36" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="48 16" stroke-dashoffset="22"/><circle cx="60" cy="60" r="20" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="28 12"/></svg>`;
 document.body.appendChild(mz);
 snd("swap");
 if (mz.animate) await mz.animate([
  { transform: "scale(1.6) rotate(0deg)", opacity: 0 },
  { transform: "scale(0.95) rotate(180deg)", opacity: 1, offset: 0.5 },
  { transform: "scale(1.1) rotate(320deg)", opacity: 0 }
 ], { duration: 680, easing: "ease-in-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 mz.remove();
 sparkBurst(D.x, D.y, ["#fde047", "#f59e0b", "#ef4444"], 22, 105);
}

// Візуалізуємо три вже обрані ефекти, без повторного жеребкування.
async function pandoraBoxFx(act, def, effects, onHit) {
 const myGame = gameId;
 snd("swap");
 await DCARD_RITES.cast(act,def,{t:"Є",r:4},false,effects);
 if (myGame !== gameId) return;
 onHit();
 const D = seatC(def);
 const colMap = { poison: "#a3e635", burn: "#fb923c", freeze: "#38bdf8", vamp: "#f43f5e", purge: "#c084fc" };
 const cols = (effects && effects.length ? effects : ["poison", "burn", "purge"]).map(e => colMap[e] || "#c084fc");
 cols.forEach((col, idx) => {
  ring(D.x, D.y, col, 124 + idx * 30);
 });
 sparkBurst(D.x, D.y, [...cols, "#ffffff", "#fde047"], 26, 128);
 crackTable();
 bigImpact(38);
 await sl(200);
 if (myGame !== gameId) return;
}

// 10. Геліос (Ґ): сліпучий сонячний промінь зверху на ціль
async function heliosBeamFx(act, def, stacks, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 const beamW = 36 + (stacks || 0) * 9;
 const beam = document.createElement("div");
 beam.style.cssText = `position:fixed;left:${D.x - beamW / 2}px;top:0;width:${beamW}px;height:${D.y + 30}px;z-index:74;pointer-events:none;background:linear-gradient(90deg,rgba(234,88,12,0) 0%,rgba(251,146,60,0.82) 22%,#fffbeb 50%,rgba(251,146,60,0.82) 78%,rgba(234,88,12,0) 100%);box-shadow:0 0 36px #fde047,0 0 64px #f97316;transform-origin:50% 0%`;
 document.body.appendChild(beam);
 snd("whoosh");
 if (beam.animate) await beam.animate([
  { transform: "scaleY(0) scaleX(0.4)", opacity: 0.3 },
  { transform: "scaleY(1) scaleX(1.15)", opacity: 1, offset: 0.35 },
  { transform: "scaleY(1) scaleX(1.3)", opacity: 1, offset: 0.7 },
  { transform: "scaleY(1) scaleX(0.15)", opacity: 0 }
 ], { duration: 640, easing: "cubic-bezier(.2,.9,.3,1)" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 beam.remove();
 onHit();
 snd("shatter");
 crackTable();
 bigImpact(35 + (stacks || 0) * 4);
 shock(D.x, D.y, "#fde047", 230);
 starburst(D.x, D.y, "#f59e0b", 150);
 sparkBurst(D.x, D.y, ["#fffbeb", "#fde047", "#f97316", "#dc2626"], 36, 145);
 shake($("p" + def));
 await sl(220);
}

// ===== БОЙОВІ АНІМАЦІЇ РЕВОРКУ ТА 3 НОВИХ КАРТ (V90) =====

// Крижаний панцир: відплата 60% крижаною шкодою у відповідь
async function iceReflectFx(def, act, reflectedDmg) {
 const myGame = gameId;
 const D = seatC(def), A = seatC(act);
 snd("shatter");
 ring(D.x, D.y, "#7dd3fc", 140);
 frostShards(D.x, D.y, 12, 65);
 await orb(def, act, "#7dd3fc");
 if (myGame !== gameId) return;
 snd("ice");
 shock(A.x, A.y, "#38bdf8", 135);
 sparkBurst(A.x, A.y, ["#e0f2fe", "#7dd3fc", "#38bdf8"], 18, 90);
 shake($("p" + act));
 await sl(180);
}

// 1. Тінь Гермеса (Ξ): активація димчастого силуету навколо плашки
async function hermesShadowActivateFx(act) {
 const myGame = gameId;
 const A = seatC(act);
 const aura = document.createElement("div");
 aura.style.cssText = `position:fixed;left:${A.x - 68}px;top:${A.y - 68}px;width:136px;height:136px;border-radius:50%;z-index:72;pointer-events:none;background:radial-gradient(circle,rgba(192,132,252,0.52) 0%,rgba(159,18,57,0.34) 48%,transparent 74%);border:2px dashed rgba(253,224,71,0.75)`;
 document.body.appendChild(aura);
 snd("swap");
 if (aura.animate) await aura.animate([
  { transform: "scale(0.45) rotate(0deg)", opacity: 0 },
  { transform: "scale(1.15) rotate(120deg)", opacity: 1, offset: 0.45 },
  { transform: "scale(1.38) rotate(220deg)", opacity: 0 }
 ], { duration: 540, easing: "ease-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 aura.remove();
 sparkBurst(A.x, A.y, ["#c084fc", "#f43f5e", "#fde047"], 18, 90);
}

// Тінь Гермеса: успішне ухилення (65%) + блискавична контратака на 20 шкоди
async function hermesDodgeCounterFx(def, act, onCounter) {
 const myGame = gameId;
 const D = seatC(def), A = seatC(act), seatEl = $("p" + def);
 snd("swap");
 pop(def, "УХИЛЕННЯ!", "#fde047");
 if (seatEl && seatEl.animate) {
  seatEl.animate([
   { transform: "translate(-50%,-50%) translateX(0)", opacity: 1, filter: "drop-shadow(0 0 0 #c084fc)" },
   { transform: "translate(-50%,-50%) translateX(-24px) skewX(-8deg)", opacity: 0.35, filter: "drop-shadow(0 0 18px #c084fc)", offset: 0.32 },
   { transform: "translate(-50%,-50%) translateX(18px) skewX(6deg)", opacity: 0.55, filter: "drop-shadow(0 0 18px #fde047)", offset: 0.68 },
   { transform: "translate(-50%,-50%) translateX(0)", opacity: 1, filter: "none" }
  ], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
 }
 sparkBurst(D.x, D.y, ["#c084fc", "#e879f9", "#fde047"], 20, 95);
 await sl(220);
 if (myGame !== gameId) return;
 strikeArrow(def, act, "#fde047");
 const W = innerWidth, H = innerHeight;
 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
 svg.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:74;pointer-events:none;filter:drop-shadow(0 0 10px #fde047)";
 svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 const mx = (D.x + A.x) / 2 + (Math.random() - 0.5) * 44, my = (D.y + A.y) / 2 - 22;
 svg.innerHTML = `<polyline points="${D.x},${D.y} ${mx},${my} ${A.x},${A.y}" fill="none" stroke="#c084fc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/><polyline points="${D.x},${D.y} ${mx},${my} ${A.x},${A.y}" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
 document.body.appendChild(svg);
 snd("slice");
 if (svg.animate) await svg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 320 }).finished.catch(() => {});
 if (myGame !== gameId) return;
 svg.remove();
 if (onCounter) onCounter();
 shock(A.x, A.y, "#c084fc", 155);
 sparkBurst(A.x, A.y, ["#fde047", "#c084fc", "#f43f5e"], 22, 105);
 shake($("p" + act));
 await sl(200);
}

// Тінь Гермеса: провал ухилення (35%) — м'яке зелене сяйво лікування +15 HP
async function hermesConsolationHealFx(def) {
 const D = seatC(def);
 snd("heal");
 ring(D.x, D.y, "#4ade80", 130);
 sparkBurst(D.x, D.y, ["#4ade80", "#a7f3d0", "#fde047"], 16, 80);
 await sl(180);
}

// 2. Пісня Сирен (Υ): звукові хвилі + переліт вкраденої карти або звуковий спалах на 30 шкоди
async function sirenSongFx(act, def, stolenCard, onApply) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 snd("swap");
 for (let w = 0; w < 3; w++) {
  const wv = document.createElement("div");
  wv.style.cssText = `position:fixed;left:${A.x - 28}px;top:${A.y - 28}px;width:56px;height:56px;border-radius:50%;z-index:72;pointer-events:none;border:2.5px solid ${w % 2 ? "#c084fc" : "#2dd4bf"};box-shadow:0 0 14px ${w % 2 ? "#a855f7" : "#14b8a6"}`;
  document.body.appendChild(wv);
  MatchCleanup.setTimeout(() => {
   if (wv.animate) {
    wv.animate([
     { transform: "translate(0,0) scale(0.5)", opacity: 0.9 },
     { transform: `translate(${(D.x - A.x) * 0.55}px,${(D.y - A.y) * 0.55}px) scale(1.55)`, opacity: 0.85, offset: 0.55 },
     { transform: `translate(${D.x - A.x}px,${D.y - A.y}px) scale(2.1)`, opacity: 0 }
    ], { duration: 480, easing: "ease-out" }).finished.then(() => wv.remove(), () => wv.remove());
   } else wv.remove();
  }, w * 110);
 }
 await sl(420);
 if (myGame !== gameId) return;
 if (stolenCard) {
  const fly = document.createElement("div");
  fly.style.cssText = `position:fixed;left:${D.x - 24}px;top:${D.y - 34}px;width:48px;height:68px;border-radius:9px;z-index:75;pointer-events:none;background:linear-gradient(155deg,#134e4a,#3b0764);border:2px solid #5eead4;box-shadow:0 0 22px #2dd4bf,0 0 12px #c084fc;display:flex;align-items:center;justify-content:center;padding:6px`;
  fly.innerHTML = iconFor(stolenCard) || SVG_IC["Υ"];
  document.body.appendChild(fly);
  snd("throw");
  if (fly.animate) await fly.animate([
   { transform: "translate(0,0) scale(0.75) rotate(-12deg)", opacity: 0.95 },
   { transform: `translate(${(A.x - D.x) * 0.5}px,${(A.y - D.y) * 0.5 - 55}px) scale(1.22) rotate(10deg)`, opacity: 1, offset: 0.52 },
   { transform: `translate(${A.x - D.x}px,${A.y - D.y}px) scale(0.85) rotate(0deg)`, opacity: 0.9 }
  ], { duration: 500, easing: "cubic-bezier(.25,.75,.35,1)" }).finished.catch(() => {});
  if (myGame !== gameId) return;
  fly.remove();
  if (onApply) onApply();
  ring(A.x, A.y, "#2dd4bf", 150);
  sparkBurst(A.x, A.y, ["#2dd4bf", "#c084fc", "#fde047"], 22, 100);
 } else {
  if (onApply) onApply();
  snd("wind");
  shock(D.x, D.y, "#2dd4bf", 185);
  ring(D.x, D.y, "#c084fc", 145);
  sparkBurst(D.x, D.y, ["#2dd4bf", "#c084fc", "#f43f5e", "#ffffff"], 26, 120);
  shake($("p" + def));
 }
 await sl(220);
}

// 3. Паща Цербера (Χ): 3 послідовні швидкі укуси (~200 мс) — розлом щита, кровотеча, чистий удар
async function cerberusMawFx(act, def, onBite1, onBite2, onBite3) {
 const myGame = gameId;
 const D = seatC(def);
 const bites = [
  { ang: -32, col: "#38bdf8", glow: "#f43f5e", sndName: "shatter", fn: onBite1 },
  { ang: 28,  col: "#a3e635", glow: "#e11d48", sndName: "slice",   fn: onBite2 },
  { ang: 0,   col: "#fde047", glow: "#dc2626", sndName: "thunder", fn: onBite3 }
 ];
 for (let k = 0; k < bites.length; k++) {
  const b = bites[k];
  const cl = document.createElement("div");
  cl.style.cssText = `position:fixed;left:${D.x - 62}px;top:${D.y - 62}px;width:124px;height:124px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 12px ${b.glow})`;
  cl.innerHTML = `<svg viewBox="0 0 120 120" style="transform:rotate(${b.ang}deg)"><path d="M22 24L96 96M40 16L104 80M16 40L80 104" stroke="${b.col}" stroke-width="6.5" stroke-linecap="round"/><path d="M22 24L96 96M40 16L104 80M16 40L80 104" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/></svg>`;
  document.body.appendChild(cl);
  snd(b.sndName);
  if (b.fn) b.fn();
  shake($("p" + def));
  sparkBurst(D.x, D.y, [b.col, b.glow, "#ffffff"], 14 + k * 4, 85 + k * 15);
  if (k === 2) { shock(D.x, D.y, "#dc2626", 190); crackTable(); }
  else ring(D.x, D.y, b.col, 115 + k * 25);
  if (cl.animate) {
   cl.animate([
    { transform: "scale(0.45)", opacity: 0 },
    { transform: "scale(1.12)", opacity: 1, offset: 0.35 },
    { transform: "scale(1.3)", opacity: 0 }
   ], { duration: 280, easing: "ease-out" }).finished.then(() => cl.remove(), () => cl.remove());
  } else MatchCleanup.setTimeout(() => cl.remove(), 260);
  if (k < 2) await sl(200);
  if (myGame !== gameId) return;
 }
 await sl(240);
}

// ===== БОЙОВІ АНІМАЦІЇ 15 НОВИХ КАРТ ЛІКУВАННЯ (V91) =====

async function healArtifactFx(act, entry, onHeal) {
 const myGame = gameId;
 await DCARD_RITES.cast(act,act,entry,true);
 if (myGame !== gameId) return;
 onHeal();
 await sl(240);
 if (myGame !== gameId) return;
}

async function fernUpgradeFx(act, upgradedIdx, newCol, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const ic = fxBox(SVG_IC["м"], 84, C.x, C.y - 32);
 ic.style.zIndex = 73;
 ic.style.filter = "drop-shadow(0 0 18px #f472b6)";
 snd("bloom");
 await an(ic, [
  { transform: "scale(0.55) rotate(-18deg)", opacity: 0 },
  { transform: "scale(1.22) rotate(8deg)", opacity: 1, offset: 0.48 },
  { transform: "scale(1.38) rotate(0deg)", opacity: 0 }
 ], 460, { easing: "ease-out" });
 if (myGame !== gameId) return;
 ic.remove();
 if (onHeal) onHeal();
 ring(C.x, C.y, newCol || "#c084fc", 150);
 sparkBurst(C.x, C.y, ["#f472b6", "#fde047", newCol || "#c084fc", "#4ade80"], 24, 102);
 if ((P[act].tourIdx ?? act) === 0 && upgradedIdx >= 0) {
  renderHand();
  const cardDom = $("hand") && $("hand").children[upgradedIdx];
  if (cardDom) {
   const r = cardDom.getBoundingClientRect();
   const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
   for (let m = 0; m < 7; m++) {
    const p = document.createElement("div");
    p.style.cssText = `position:fixed;left:${C.x}px;top:${C.y}px;width:7px;height:7px;border-radius:50%;background:${m % 2 ? "#fde047" : (newCol || "#c084fc")};box-shadow:0 0 10px #fde047;z-index:76;pointer-events:none`;
    document.body.appendChild(p);
    an(p, [
     { transform: "translate(0,0) scale(1)", opacity: 1 },
     { transform: `translate(${tx - C.x + (Math.random() - 0.5) * 20}px,${ty - C.y}px) scale(0.5)`, opacity: 0 }
    ], 380, { delay: m * 28, easing: "ease-in" }).then(() => p.remove());
   }
   if (cardDom.animate) {
    cardDom.animate([
     { filter: "brightness(1)", boxShadow: `0 0 0px ${newCol || "#c084fc"}` },
     { filter: "brightness(1.75)", boxShadow: `0 0 26px ${newCol || "#fde047"}` },
     { filter: "brightness(1)", boxShadow: `0 0 0px ${newCol || "#c084fc"}` }
    ], { duration: 600 });
   }
  }
 }
 await sl(300);
}

async function perunBlessingFx(act, boostedIdx, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const ic = fxBox(SVG_IC["ц"], 86, C.x, C.y - 30);
 ic.style.zIndex = 73;
 ic.style.filter = "drop-shadow(0 0 20px #facc15)";
 snd("wind");
 await an(ic, [
  { transform: "scale(0.5) rotate(-14deg)", opacity: 0 },
  { transform: "scale(1.25) rotate(6deg)", opacity: 1, offset: 0.45 },
  { transform: "scale(1.42) rotate(0deg)", opacity: 0 }
 ], 440, { easing: "ease-out" });
 if (myGame !== gameId) return;
 ic.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, "#facc15", 160);
 sparkBurst(C.x, C.y, ["#fef08a", "#f59e0b", "#ef4444", "#4ade80"], 24, 108);
 if ((P[act].tourIdx ?? act) === 0 && boostedIdx >= 0) {
  renderHand();
  const cardDom = $("hand") && $("hand").children[boostedIdx];
  if (cardDom) {
   const r = cardDom.getBoundingClientRect();
   const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
   for (let m = 0; m < 7; m++) {
    const p = document.createElement("div");
    p.style.cssText = `position:fixed;left:${C.x}px;top:${C.y}px;width:7px;height:7px;border-radius:50%;background:#fde047;box-shadow:0 0 10px #facc15;z-index:76;pointer-events:none`;
    document.body.appendChild(p);
    an(p, [
     { transform: "translate(0,0) scale(1)", opacity: 1 },
     { transform: `translate(${tx - C.x + (Math.random() - 0.5) * 18}px,${ty - C.y}px) scale(0.55)`, opacity: 0 }
    ], 360, { delay: m * 26, easing: "ease-in" }).then(() => p.remove());
   }
   if (cardDom.animate) {
    cardDom.animate([
     { filter: "brightness(1)", boxShadow: "0 0 0px #facc15" },
     { filter: "brightness(1.8)", boxShadow: "0 0 26px #facc15" },
     { filter: "brightness(1)", boxShadow: "0 0 0px #facc15" }
    ], { duration: 560 });
   }
  }
 }
 await sl(300);
}

async function dragonBloodEchoFx(act, echoHeal) {
 const C = seatC(act);
 snd("heal");
 shock(C.x, C.y, "#f43f5e", 155);
 ring(C.x, C.y, "#4ade80", 125);
 sparkBurst(C.x, C.y, ["#f43f5e", "#fde047", "#4ade80", "#ffffff"], 24, 104);
 await sl(220);
}

async function idunnApplesFx(act, newMaxHp, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const ic = fxBox(SVG_IC["ч"], 94, C.x, C.y - 32);
 ic.style.zIndex = 74;
 ic.style.filter = "drop-shadow(0 0 22px #fde047)";
 await an(ic, [
  { transform: "translateY(14px) scale(0.5)", opacity: 0 },
  { transform: "translateY(-10px) scale(1.26)", opacity: 1, offset: 0.48 },
  { transform: "translateY(-26px) scale(1.12)", opacity: 0 }
 ], 560, { easing: "ease-out" });
 if (myGame !== gameId) return;
 ic.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, "#fde047", 190);
 ring(C.x, C.y, "#4ade80", 150);
 sparkBurst(C.x, C.y, ["#fffbeb", "#fef08a", "#f59e0b", "#4ade80"], 30, 120);
 await sl(280);
}

async function philosopherStoneFx(act, transmutedCount, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const circle = document.createElement("div");
 circle.style.cssText = `position:fixed;left:${C.x - 66}px;top:${C.y - 66}px;width:132px;height:132px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 18px #fbbf24)`;
 circle.innerHTML = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="12 5"/><polygon points="60,12 104,88 16,88" fill="none" stroke="#f43f5e" stroke-width="2.6"/><polygon points="60,108 104,32 16,32" fill="none" stroke="#4ade80" stroke-width="2.2" opacity="0.85"/></svg>`;
 document.body.appendChild(circle);
 snd("swap");
 if (circle.animate) await circle.animate([
  { transform: "scale(0.35) rotate(0deg)", opacity: 0 },
  { transform: "scale(1.12) rotate(120deg)", opacity: 1, offset: 0.55 },
  { transform: "scale(1.35) rotate(220deg)", opacity: 0 }
 ], { duration: 640, easing: "ease-in-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 circle.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, "#f43f5e", 185);
 ring(C.x, C.y, "#4ade80", 155);
 sparkBurst(C.x, C.y, ["#f43f5e", "#fde047", "#4ade80", "#38bdf8"], 28 + Math.min(16, (transmutedCount || 0) * 5), 118);
 await sl(260);
}

async function eternalYouthFx(act, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const beam = document.createElement("div");
 beam.style.cssText = `position:fixed;left:${C.x - 36}px;top:0;width:72px;height:${C.y + 42}px;z-index:73;pointer-events:none;background:linear-gradient(90deg,rgba(45,212,191,0) 0%,rgba(110,231,183,0.72) 28%,#fffbeb 50%,rgba(253,224,71,0.72) 72%,rgba(45,212,191,0) 100%);box-shadow:0 0 34px #6ee7b7,0 0 58px #fde047;transform-origin:50% 100%`;
 document.body.appendChild(beam);
 snd("water");
 if (beam.animate) await beam.animate([
  { transform: "scaleY(0.1) scaleX(0.4)", opacity: 0 },
  { transform: "scaleY(1) scaleX(1.15)", opacity: 1, offset: 0.45 },
  { transform: "scaleY(1) scaleX(0.2)", opacity: 0 }
 ], { duration: 620, easing: "ease-out" }).finished.catch(() => {});
 if (myGame !== gameId) return;
 beam.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, "#6ee7b7", 195);
 ring(C.x, C.y, "#fde047", 155);
 sparkBurst(C.x, C.y, ["#ffffff", "#6ee7b7", "#fde047", "#34d399"], 32, 125);
 await sl(260);
}

// ===== КАСТОМНІ БОЙОВІ АНІМАЦІЇ (АҐНЕЯСТРА, ОКО МЕДУЗИ, СЕРП АРЕСА, КРИЖАНА ГОЛКА, ПРОБІЙНИК, Ц, Ж, Ш, Ю, п, ф, л) =====

// 1. Аґнеястра (a): вогняна міфічна стріла з полум'яним вибухом жару
async function agneyastraFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const arrow = document.createElement("div");
 arrow.style.cssText = `position:fixed;left:${A.x - 62}px;top:${A.y - 26}px;width:124px;height:52px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 14px #f97316) drop-shadow(0 0 28px #ef4444)`;
 arrow.innerHTML = `<svg viewBox="0 0 124 52" width="124" height="52" style="overflow:visible">
  <defs>
   <linearGradient id="agnShaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#dc2626" stop-opacity="0"/><stop offset="35%" stop-color="#f97316"/><stop offset="82%" stop-color="#fef08a"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
  </defs>
  <path d="M4 26 Q32 10 66 22 Q92 14 114 26 Q92 38 66 30 Q32 42 4 26 Z" fill="#ea580c" opacity="0.45"/>
  <path d="M16 26 L98 26" stroke="url(#agnShaft)" stroke-width="5.5" stroke-linecap="round"/>
  <polygon points="120,26 92,15 100,26 92,37" fill="#fffbeb" stroke="#fb923c" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M22 26 L8 16 M28 26 L12 36 M40 26 L26 17 M44 26 L30 35" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
 </svg>`;
 document.body.appendChild(arrow);
 const stop = trail(arrow, "#f97316");
 snd("throw");
 await an(arrow, [
  { transform: `translate(0,0) rotate(${ang}deg) scale(0.65)`, opacity: 0.7 },
  { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 14}px) rotate(${ang}deg) scale(1.18)`, opacity: 1, offset: 0.5 },
  { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.28)`, opacity: 1 }
 ], 310, { easing: "cubic-bezier(.22,.8,.32,1)" });
 if (myGame !== gameId) return;
 stop();
 arrow.remove();
 if (onHit) onHit();
 shake($("p" + def));
 const nova = document.createElement("div");
 nova.style.cssText = `position:fixed;left:${D.x - 90}px;top:${D.y - 90}px;width:180px;height:180px;z-index:74;pointer-events:none;border-radius:50%;background:radial-gradient(circle,#fffbeb 0%,#fde047 22%,#f97316 52%,rgba(220,38,38,0) 76%);filter:drop-shadow(0 0 24px #f97316)`;
 document.body.appendChild(nova);
 shock(D.x, D.y, "#f97316", 205);
 ring(D.x, D.y, "#fde047", 155);
 starburst(D.x, D.y, "#fb923c", 145);
 sparkBurst(D.x, D.y, ["#fffbeb", "#fde047", "#f97316", "#dc2626"], 32, 145);
 await an(nova, [
  { transform: "scale(0.25)", opacity: 0.95 },
  { transform: "scale(1.15)", opacity: 0.85, offset: 0.4 },
  { transform: "scale(1.5)", opacity: 0 }
 ], 420, { easing: "ease-out" });
 if (myGame !== gameId) return;
 nova.remove();
}

// 2. Око Медузи (q): промінь погляду Горгони + тріщини скам'яніння
async function medusaEyeFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const len = Math.hypot(dx, dy) || 1;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const eye = document.createElement("div");
 eye.style.cssText = `position:fixed;left:${A.x - 42}px;top:${A.y - 42}px;width:84px;height:84px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 18px #34d399) drop-shadow(0 0 28px #a855f7)`;
 eye.innerHTML = `<svg viewBox="0 0 84 84" width="84" height="84"><path d="M6 42 Q42 10 78 42 Q42 74 6 42 Z" fill="#064e3b" stroke="#6ee7b7" stroke-width="2.6"/><circle cx="42" cy="42" r="16" fill="#10b981" stroke="#fde047" stroke-width="2"/><ellipse cx="42" cy="42" rx="4.5" ry="13.5" fill="#020617"/><circle cx="38" cy="36" r="2.6" fill="#ecfdf5"/></svg>`;
 document.body.appendChild(eye);
 snd("poison");
 await an(eye, [
  { transform: "scale(0.2, 0.05)", opacity: 0 },
  { transform: "scale(1.12, 1.05)", opacity: 1, offset: 0.6 },
  { transform: "scale(1, 1)", opacity: 1 }
 ], 240, { easing: "ease-out" });
 if (myGame !== gameId) return;
 const beam = document.createElement("div");
 beam.style.cssText = `position:fixed;left:${A.x}px;top:${A.y - 11}px;width:${len}px;height:22px;z-index:74;pointer-events:none;transform-origin:0 50%;transform:rotate(${ang}deg);background:linear-gradient(180deg,rgba(52,211,153,0) 0%,rgba(52,211,153,0.88) 32%,#ecfdf5 50%,rgba(168,85,247,0.85) 68%,rgba(168,85,247,0) 100%);box-shadow:0 0 22px #34d399,0 0 34px #a855f7`;
 document.body.appendChild(beam);
 await an(beam, [
  { transform: `rotate(${ang}deg) scaleX(0.05) scaleY(0.4)`, opacity: 0.6 },
  { transform: `rotate(${ang}deg) scaleX(1) scaleY(1.25)`, opacity: 1, offset: 0.45 },
  { transform: `rotate(${ang}deg) scaleX(1) scaleY(0.2)`, opacity: 0 }
 ], 320, { easing: "ease-out" });
 if (myGame !== gameId) return;
 beam.remove();
 if (onHit) onHit();
 snd("shatter");
 shake($("p" + def));
 const stone = document.createElement("div");
 stone.style.cssText = `position:fixed;left:${D.x - 62}px;top:${D.y - 62}px;width:124px;height:124px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 14px #34d399)`;
 stone.innerHTML = `<svg viewBox="0 0 124 124" width="124" height="124"><polygon points="62,10 108,36 102,94 62,114 22,94 16,36" fill="rgba(100,116,139,0.34)" stroke="#cbd5e1" stroke-width="2.6"/><path d="M62 12 L52 54 L84 68 L60 112 M18 38 L52 54 M106 38 L76 58" fill="none" stroke="#6ee7b7" stroke-width="2.4" stroke-linecap="round"/></svg>`;
 document.body.appendChild(stone);
 ring(D.x, D.y, "#34d399", 155);
 sparkBurst(D.x, D.y, ["#94a3b8", "#e2e8f0", "#34d399", "#c084fc"], 26, 115);
 await Promise.all([
  an(stone, [
   { transform: "scale(0.5) rotate(-8deg)", opacity: 0 },
   { transform: "scale(1.06) rotate(4deg)", opacity: 1, offset: 0.35 },
   { transform: "scale(1.2) rotate(0deg)", opacity: 0 }
  ], 460, { easing: "ease-out" }),
  an(eye, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.6)" }], 260)
 ]);
 if (myGame !== gameId) return;
 stone.remove(); eye.remove();
}

// 3. Серп Ареса (d, r=3): багряно-золотий кривавий розмах серпом
async function aresSickleFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const sickle = document.createElement("div");
 sickle.style.cssText = `position:fixed;left:${A.x - 54}px;top:${A.y - 54}px;width:108px;height:108px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 16px #ef4444) drop-shadow(0 0 28px #fbbf24)`;
 sickle.innerHTML = `<svg viewBox="0 0 108 108" width="108" height="108" style="overflow:visible">
  <defs><linearGradient id="arScBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fda4af"/><stop offset="100%" stop-color="#be123c"/></linearGradient></defs>
  <path d="M22 24 C58 6 94 26 88 64 C84 82 68 92 52 92 C66 80 72 64 66 48 C58 32 40 28 22 24 Z" fill="url(#arScBl)" stroke="#fde047" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M52 92 L26 98 L22 86 L46 82 Z" fill="#78350f" stroke="#fbbf24" stroke-width="1.8"/>
 </svg>`;
 document.body.appendChild(sickle);
 const stop = trail(sickle, "#ef4444");
 snd("slice");
 await an(sickle, [
  { transform: "translate(0,0) rotate(-110deg) scale(0.7)", opacity: 0.75 },
  { transform: `translate(${dx * 0.65 - 26}px,${dy * 0.65 - 32}px) rotate(110deg) scale(1.22)`, opacity: 1, offset: 0.55 },
  { transform: `translate(${dx}px,${dy}px) rotate(320deg) scale(1.32)`, opacity: 1 }
 ], 320, { easing: "cubic-bezier(.2,.85,.35,1)" });
 if (myGame !== gameId) return;
 stop();
 if (onHit) onHit();
 snd("clang"); snd("hit", 35);
 shake($("p" + def));
 const slash = document.createElement("div");
 slash.style.cssText = `position:fixed;left:${D.x - 86}px;top:${D.y - 86}px;width:172px;height:172px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 18px #ef4444)`;
 slash.innerHTML = `<svg viewBox="0 0 172 172" width="172" height="172"><path d="M24 134 C58 46 112 20 154 30 C116 48 76 84 48 144 Z" fill="#fef08a" stroke="#ef4444" stroke-width="3.5"/></svg>`;
 document.body.appendChild(slash);
 shock(D.x, D.y, "#ef4444", 195);
 ring(D.x, D.y, "#fbbf24", 150);
 sparkBurst(D.x, D.y, ["#fffbeb", "#fde047", "#ef4444", "#be123c"], 28, 138);
 await Promise.all([
  an(slash, [
   { transform: "scale(0.45) rotate(-18deg)", opacity: 1 },
   { transform: "scale(1.18) rotate(8deg)", opacity: 0.9, offset: 0.45 },
   { transform: "scale(1.38) rotate(16deg)", opacity: 0 }
  ], 380, { easing: "ease-out" }),
  an(sickle, [
   { transform: `translate(${dx}px,${dy}px) rotate(320deg) scale(1.32)`, opacity: 1 },
   { transform: `translate(${dx + 22}px,${dy + 16}px) rotate(420deg) scale(0.9)`, opacity: 0 }
  ], 280)
 ]);
 if (myGame !== gameId) return;
 slash.remove(); sickle.remove();
}

// 4. Крижана голка (y): швидкий кришталевий спис із заморожувальними осколками
async function iceNeedleFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const needle = document.createElement("div");
 needle.style.cssText = `position:fixed;left:${A.x - 56}px;top:${A.y - 16}px;width:112px;height:32px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 14px #38bdf8) drop-shadow(0 0 24px #bae6fd)`;
 needle.innerHTML = `<svg viewBox="0 0 112 32" width="112" height="32" style="overflow:visible">
  <polygon points="108,16 74,7 8,16 74,25" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/>
  <line x1="16" y1="16" x2="102" y2="16" stroke="#ffffff" stroke-width="2.2"/>
  <polygon points="62,16 46,8 52,16 46,24" fill="#7dd3fc"/>
 </svg>`;
 document.body.appendChild(needle);
 const stop = trail(needle, "#7dd3fc");
 snd("ice");
 await an(needle, [
  { transform: `translate(0,0) rotate(${ang}deg) scale(0.55)`, opacity: 0 },
  { transform: `translate(${dx * 0.2}px,${dy * 0.2}px) rotate(${ang}deg) scale(1.12)`, opacity: 1, offset: 0.3 },
  { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.15)`, opacity: 1 }
 ], 280, { easing: "cubic-bezier(.45,0,.85,.4)" });
 if (myGame !== gameId) return;
 stop();
 needle.remove();
 if (onHit) onHit();
 snd("shatter");
 shake($("p" + def));
 ring(D.x, D.y, "#7dd3fc", 135);
 frostShards(D.x, D.y, 20, 120);
 sparkBurst(D.x, D.y, ["#ffffff", "#e0f2fe", "#7dd3fc", "#0284c7"], 18, 105);
 await sl(220);
}

// 5. Пробійник (Z): бронебійний спис із ефектом пролому щита
async function piercerFx(act, def, brokeAegis, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const lance = document.createElement("div");
 lance.style.cssText = `position:fixed;left:${A.x - 64}px;top:${A.y - 20}px;width:128px;height:40px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 16px #a855f7) drop-shadow(0 0 26px #fde047)`;
 lance.innerHTML = `<svg viewBox="0 0 128 40" width="128" height="40" style="overflow:visible">
  <line x1="6" y1="20" x2="90" y2="20" stroke="#c084fc" stroke-width="5" stroke-linecap="round"/>
  <polygon points="124,20 82,7 92,20 82,33" fill="#fffbeb" stroke="#a855f7" stroke-width="2" stroke-linejoin="round"/>
  <path d="M56 10 L76 20 L56 30" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
 </svg>`;
 document.body.appendChild(lance);
 const stop = trail(lance, "#c084fc");
 snd("slice");
 await an(lance, [
  { transform: `translate(${-dx * 0.08}px,${-dy * 0.08}px) rotate(${ang}deg) scale(0.8)`, opacity: 0.8 },
  { transform: `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(1.24)`, opacity: 1 }
 ], 260, { easing: "cubic-bezier(.55,0,.95,.45)" });
 if (myGame !== gameId) return;
 stop();
 lance.remove();
 if (onHit) onHit();
 snd("shatter"); snd("clang");
 shake($("p" + def));
 const brk = document.createElement("div");
 brk.style.cssText = `position:fixed;left:${D.x - 72}px;top:${D.y - 72}px;width:144px;height:144px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 16px ${brokeAegis ? "#38bdf8" : "#c084fc"})`;
 brk.innerHTML = `<svg viewBox="0 0 144 144" width="144" height="144"><polygon points="72,12 124,42 124,102 72,132 20,102 20,42" fill="none" stroke="${brokeAegis ? "#38bdf8" : "#c084fc"}" stroke-width="3.5" stroke-dasharray="22 10"/><path d="M26 26 L118 118 M118 26 L26 118" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/></svg>`;
 document.body.appendChild(brk);
 shock(D.x, D.y, brokeAegis ? "#38bdf8" : "#a855f7", 180);
 starburst(D.x, D.y, "#fde047", 130);
 sparkBurst(D.x, D.y, ["#ffffff", "#fde047", "#c084fc", "#38bdf8"], brokeAegis ? 32 : 22, 130);
 await an(brk, [
  { transform: "scale(0.55) rotate(0deg)", opacity: 1 },
  { transform: "scale(1.28) rotate(24deg)", opacity: 0 }
 ], 380, { easing: "ease-out" });
 if (myGame !== gameId) return;
 brk.remove();
}

// 6. Укус Цербера (Ц): пекельні ікла з багряним стисканням і кровотечею
async function cerberusBiteFx(act, def, onHit) {
 const myGame = gameId;
 const D = seatC(def);
 const topJ = document.createElement("div");
 const botJ = document.createElement("div");
 topJ.style.cssText = `position:fixed;left:${D.x - 64}px;top:${D.y - 74}px;width:128px;height:66px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 14px #e11d48)`;
 botJ.style.cssText = `position:fixed;left:${D.x - 60}px;top:${D.y + 8}px;width:120px;height:62px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 14px #e11d48)`;
 topJ.innerHTML = `<svg viewBox="0 0 128 66" width="128" height="66"><path d="M12 8 L26 56 L42 18 L56 44 L72 18 L86 44 L102 56 L116 8 Z" fill="#fff1f2" stroke="#e11d48" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
 botJ.innerHTML = `<svg viewBox="0 0 120 62" width="120" height="62"><path d="M12 54 L26 10 L42 42 L60 16 L78 42 L94 10 L108 54 Z" fill="#fff1f2" stroke="#e11d48" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
 document.body.append(topJ, botJ);
 snd("slice");
 await Promise.all([
  an(topJ, [{ transform: "translateY(-26px) scale(0.9)", opacity: 0 }, { transform: "translateY(22px) scale(1.06)", opacity: 1 }], 220, { easing: "cubic-bezier(.7,0,1,1)" }),
  an(botJ, [{ transform: "translateY(26px) scale(0.9)", opacity: 0 }, { transform: "translateY(-22px) scale(1.06)", opacity: 1 }], 220, { easing: "cubic-bezier(.7,0,1,1)" })
 ]);
 if (myGame !== gameId) return;
 if (onHit) onHit();
 snd("thud");
 shake($("p" + def));
 ring(D.x, D.y, "#e11d48", 135);
 sparkBurst(D.x, D.y, ["#e11d48", "#fb7185", "#f97316", "#fff1f2"], 22, 110);
 await Promise.all([
  an(topJ, [{ transform: "translateY(22px)", opacity: 1 }, { transform: "translateY(4px) scale(1.15)", opacity: 0 }], 240),
  an(botJ, [{ transform: "translateY(-22px)", opacity: 1 }, { transform: "translateY(-4px) scale(1.15)", opacity: 0 }], 240)
 ]);
 if (myGame !== gameId) return;
 topJ.remove(); botJ.remove();
}

// 7. Іскра Гефеста (Ж): розпечена ковальська іскра з антищитовим спалахом
async function hephaestusSparkFx(act, def, hitShield, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const spk = document.createElement("div");
 spk.style.cssText = `position:fixed;left:${A.x - 28}px;top:${A.y - 28}px;width:56px;height:56px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 14px #f97316) drop-shadow(0 0 24px #fde047)`;
 spk.innerHTML = `<svg viewBox="0 0 56 56" width="56" height="56"><polygon points="28,2 34,20 54,28 34,36 28,54 22,36 2,28 22,20" fill="#fffbeb" stroke="#fb923c" stroke-width="2"/><circle cx="28" cy="28" r="8" fill="#fde047"/></svg>`;
 document.body.appendChild(spk);
 const stop = trail(spk, "#fb923c");
 snd("anvil");
 await an(spk, [
  { transform: "translate(0,0) rotate(0deg) scale(0.7)", opacity: 0.85 },
  { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 30}px) rotate(180deg) scale(1.25)`, opacity: 1, offset: 0.5 },
  { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(1.15)`, opacity: 1 }
 ], 290, { easing: "cubic-bezier(.25,.75,.35,1)" });
 if (myGame !== gameId) return;
 stop();
 spk.remove();
 if (onHit) onHit();
 snd(hitShield ? "shatter" : "clang");
 shake($("p" + def));
 starburst(D.x, D.y, "#fb923c", hitShield ? 150 : 115);
 ring(D.x, D.y, hitShield ? "#38bdf8" : "#fde047", 135);
 sparkBurst(D.x, D.y, hitShield ? ["#ffffff", "#fde047", "#f97316", "#38bdf8"] : ["#ffffff", "#fde047", "#fb923c", "#ea580c"], hitShield ? 28 : 20, 125);
 await sl(200);
}

// 8. Хвиля Посейдона (Ш): бірюзовий морський гребінь, що змиває бафи
async function poseidonWaveFx(act, def, onHit) {
 const myGame = gameId;
 const A = seatC(act), D = seatC(def);
 const dx = D.x - A.x, dy = D.y - A.y;
 const ang = Math.atan2(dy, dx) * 180 / Math.PI;
 const wave = document.createElement("div");
 wave.style.cssText = `position:fixed;left:${A.x - 48}px;top:${A.y - 44}px;width:96px;height:88px;z-index:75;pointer-events:none;filter:drop-shadow(0 0 16px #2dd4bf) drop-shadow(0 0 24px #38bdf8)`;
 wave.innerHTML = `<svg viewBox="0 0 96 88" width="96" height="88" style="overflow:visible">
  <path d="M12 68 C22 24 54 10 82 26 C64 26 58 40 68 50 C78 58 68 74 44 74 C28 74 18 72 12 68 Z" fill="rgba(45,212,191,0.85)" stroke="#ccfbf1" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M24 56 C36 32 56 26 74 32" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
 </svg>`;
 document.body.appendChild(wave);
 const stop = trail(wave, "#2dd4bf");
 snd("water");
 await an(wave, [
  { transform: `translate(0,0) rotate(${ang * 0.2}deg) scale(0.55)`, opacity: 0.6 },
  { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 12}px) rotate(${ang * 0.2}deg) scale(1.18)`, opacity: 1, offset: 0.55 },
  { transform: `translate(${dx}px,${dy}px) rotate(${ang * 0.2}deg) scale(1.38)`, opacity: 0.9 }
 ], 340, { easing: "cubic-bezier(.22,.82,.35,1)" });
 if (myGame !== gameId) return;
 stop();
 if (onHit) onHit();
 snd("hit", 16);
 shake($("p" + def));
 shock(D.x, D.y, "#2dd4bf", 165);
 ring(D.x, D.y, "#38bdf8", 130);
 sparkBurst(D.x, D.y, ["#ccfbf1", "#2dd4bf", "#38bdf8", "#ffffff"], 24, 118);
 await an(wave, [
  { transform: `translate(${dx}px,${dy}px) scale(1.38)`, opacity: 0.9 },
  { transform: `translate(${dx}px,${dy + 14}px) scale(1.7)`, opacity: 0 }
 ], 240);
 if (myGame !== gameId) return;
 wave.remove();
}

// 9. Вітер Борея (Ю): морозний північний вихор із крижаними стрічками
async function boreasWindFx(act, def, onHit) {
 const myGame = gameId;
 snd("wind");
 await DCARD_RITES.cast(act,def,{t:"Ю",r:0});
 if (myGame !== gameId) return;
 onHit();
 const D = seatC(def);
 ring(D.x, D.y, "#bae6fd", 145);
 frostShards(D.x, D.y, 16, 110);
 sparkBurst(D.x, D.y, ["#ffffff", "#e0f2fe", "#7dd3fc", "#38bdf8"], 18, 105);
 await sl(220);
 if (myGame !== gameId) return;
}

// 10. Серце Голема (п): магматичне кам'яне серце + базальтовий щит навколо медальйона
async function golemHeartFx(act, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const core = fxBox(SVG_IC["п"], 86, C.x, C.y - 26);
 core.style.zIndex = 74;
 core.style.filter = "drop-shadow(0 0 20px #f97316)";
 const plates = document.createElement("div");
 plates.style.cssText = `position:fixed;left:${C.x - 68}px;top:${C.y - 68}px;width:136px;height:136px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 14px #f97316)`;
 plates.innerHTML = `<svg viewBox="0 0 136 136" width="136" height="136"><polygon points="68,6 120,36 120,100 68,130 16,100 16,36" fill="rgba(249,115,22,0.14)" stroke="#fb923c" stroke-width="4" stroke-dasharray="28 12"/><polygon points="68,18 110,42 110,94 68,118 26,94 26,42" fill="none" stroke="#cbd5e1" stroke-width="2.5"/></svg>`;
 document.body.appendChild(plates);
 snd("anvil");
 await Promise.all([
  an(core, [
   { transform: "translateY(14px) scale(0.55)", opacity: 0 },
   { transform: "translateY(-8px) scale(1.22)", opacity: 1, offset: 0.45 },
   { transform: "translateY(-18px) scale(1.0)", opacity: 0 }
  ], 520, { easing: "ease-out" }),
  an(plates, [
   { transform: "scale(1.45) rotate(-45deg)", opacity: 0 },
   { transform: "scale(1.0) rotate(0deg)", opacity: 1, offset: 0.48 },
   { transform: "scale(1.12) rotate(30deg)", opacity: 0 }
  ], 560, { easing: "ease-out" })
 ]);
 if (myGame !== gameId) return;
 core.remove(); plates.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, "#f97316", 170);
 ring(C.x, C.y, "#fde047", 140);
 sparkBurst(C.x, C.y, ["#f97316", "#fde047", "#94a3b8", "#4ade80"], 26, 115);
 await sl(220);
}

// 11. Кров Дракона (ф): подвійний рубіново-вогняний вихор зарядки ×1.5
async function dragonBloodCastFx(act, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const ic = fxBox(SVG_IC["ф"], 88, C.x, C.y - 26);
 ic.style.zIndex = 74;
 ic.style.filter = "drop-shadow(0 0 22px #e11d48) drop-shadow(0 0 34px #f97316)";
 const aura = document.createElement("div");
 aura.style.cssText = `position:fixed;left:${C.x - 74}px;top:${C.y - 74}px;width:148px;height:148px;z-index:73;pointer-events:none;filter:drop-shadow(0 0 18px #f43f5e)`;
 aura.innerHTML = `<svg viewBox="0 0 148 148" width="148" height="148"><circle cx="74" cy="74" r="62" fill="none" stroke="#e11d48" stroke-width="4.5" stroke-dasharray="36 18 14 18"/><circle cx="74" cy="74" r="46" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="24 14"/></svg>`;
 document.body.appendChild(aura);
 await Promise.all([
  an(ic, [
   { transform: "translateY(16px) scale(0.55)", opacity: 0 },
   { transform: "translateY(-10px) scale(1.24)", opacity: 1, offset: 0.48 },
   { transform: "translateY(-24px) scale(1.06)", opacity: 0 }
  ], 540, { easing: "ease-out" }),
  an(aura, [
   { transform: "scale(0.35) rotate(0deg)", opacity: 0 },
   { transform: "scale(1.08) rotate(180deg)", opacity: 1, offset: 0.5 },
   { transform: "scale(1.38) rotate(340deg)", opacity: 0 }
  ], 580, { easing: "ease-out" })
 ]);
 if (myGame !== gameId) return;
 ic.remove(); aura.remove();
 if (onHeal) onHeal();
 snd("forgeFlame");
 shock(C.x, C.y, "#e11d48", 185);
 ring(C.x, C.y, "#fde047", 150);
 sparkBurst(C.x, C.y, ["#f43f5e", "#fde047", "#f97316", "#4ade80"], 30, 125);
 await sl(220);
}

// 12. Поцілунок Валькірії (л): розкриття сяючих крил Валькірії (посилений німб при <35 HP)
async function valkyrieKissFx(act, isLowHp, onHeal) {
 const myGame = gameId;
 const C = seatC(act);
 const wings = document.createElement("div");
 wings.style.cssText = `position:fixed;left:${C.x - 104}px;top:${C.y - 62}px;width:208px;height:124px;z-index:74;pointer-events:none;filter:drop-shadow(0 0 ${isLowHp ? 24 : 16}px ${isLowHp ? "#fde047" : "#c084fc"})`;
 wings.innerHTML = `<svg viewBox="0 0 208 124" width="208" height="124" style="overflow:visible">
  <defs><linearGradient id="vlkW" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="${isLowHp ? "#fde047" : "#e879f9"}"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs>
  <path d="M98 76 C70 28 32 10 8 18 C22 36 32 48 50 56 C30 56 18 62 12 72 C36 78 62 82 98 84 Z" fill="url(#vlkW)" stroke="#fffbeb" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M110 76 C138 28 176 10 200 18 C186 36 176 48 158 56 C178 56 190 62 196 72 C172 78 146 82 110 84 Z" fill="url(#vlkW)" stroke="#fffbeb" stroke-width="1.8" stroke-linejoin="round"/>
  ${isLowHp ? `<ellipse cx="104" cy="24" rx="28" ry="8" fill="none" stroke="#fde047" stroke-width="3"/>` : ""}
 </svg>`;
 document.body.appendChild(wings);
 snd("bloom");
 await an(wings, [
  { transform: "scale(0.35, 0.55) translateY(16px)", opacity: 0 },
  { transform: `scale(${isLowHp ? 1.18 : 1.04}, 1.06) translateY(-8px)`, opacity: 1, offset: 0.45 },
  { transform: "scale(1.26, 0.96) translateY(-20px)", opacity: 0 }
 ], isLowHp ? 640 : 520, { easing: "ease-out" });
 if (myGame !== gameId) return;
 wings.remove();
 if (onHeal) onHeal();
 shock(C.x, C.y, isLowHp ? "#fde047" : "#c084fc", isLowHp ? 195 : 155);
 ring(C.x, C.y, "#4ade80", 145);
 if (isLowHp) starburst(C.x, C.y, "#fde047", 150);
 sparkBurst(C.x, C.y, isLowHp ? ["#fffbeb", "#fde047", "#e879f9", "#4ade80"] : ["#e879f9", "#c084fc", "#4ade80", "#ffffff"], isLowHp ? 32 : 22, 122);
 await sl(220);
}

// =========================================================================
// ГЛАВА II «ПІКИ ГІПЕРБОРЕЇ» — VFX СНІГОВИХ ЩИТІВ ТА ПАСИВУ БОРЕЯ
// =========================================================================

// Снігова пилюка при блокуванні удару щитами «Крижаний Бастіон» та «Егіда Вічної Мерзлоти»
function snowDustBlockFx(defIdx, isGold = false) {
 try {
  const C = seatC(defIdx);
  const cols = isGold
   ? ["#ffffff", "#e0f2fe", "#7dd3fc", "#fde047", "#fef08a"]
   : ["#ffffff", "#e0f2fe", "#bae6fd", "#38bdf8"];
  frostShards(C.x, C.y, isGold ? 16 : 12, isGold ? 92 : 76);
  sparkBurst(C.x, C.y, cols, isGold ? 20 : 14, isGold ? 96 : 80);
  ring(C.x, C.y, isGold ? "#fde047" : "#bae6fd", isGold ? 132 : 112);
 } catch (e) {}
}

// Пасивна здібність Борея (раз на 3 ходи): «Крижаний порив»
async function boreasPassiveGustFx(bossIdx, targetIdx, onHit) {
 const myGame = gameId;
 try {
  const A = seatC(bossIdx), D = seatC(targetIdx);
  const dx = D.x - A.x, dy = D.y - A.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const gust = document.createElement("div");
  gust.style.cssText = `position:fixed;left:${A.x}px;top:${A.y - 14}px;width:${dist}px;height:28px;transform-origin:0 50%;border-radius:99px;z-index:74;pointer-events:none;background:linear-gradient(90deg,rgba(125,211,252,0),rgba(186,230,253,0.75) 50%,#ffffff 88%,rgba(56,189,248,0))`;
  document.body.appendChild(gust);
  snd("ice");
  await an(gust, [
   { transform: `rotate(${ang}deg) scaleX(0.1)`, opacity: 0.95 },
   { transform: `rotate(${ang}deg) scaleX(1.06)`, opacity: 1, offset: 0.6 },
   { transform: `rotate(${ang}deg) scaleX(1.12)`, opacity: 0 }
  ], 440, { easing: "ease-out" });
  if (myGame !== gameId) return;
  gust.remove();
  if (onHit) onHit();
  shake($("p" + targetIdx));
  frostShards(D.x, D.y, 20, 108);
  ring(D.x, D.y, "#7dd3fc", 155);
  await sl(260);
  if (myGame !== gameId) return;
 } catch (e) { if (onHit) onHit(); }
}
